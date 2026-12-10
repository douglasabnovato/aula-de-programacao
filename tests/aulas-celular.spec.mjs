import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Critério 8 do docs/MVP.md (#43): cada aula com status "disponivel" em
// cursos.js abre no celular sem rolagem horizontal da página e sem texto
// cortado. Duas larguras: 375 px (o celular comum, pedido na #43) e 320 px
// (a medida do reflow da WCAG 1.4.10, R19 do #50).
// Uma caixa pode rolar por dentro (overflow-x auto ou scroll), desde que dê
// para chegar nela pelo teclado (tabindex="0"). Fontes da web e vídeos externos
// ficam bloqueados.

const contexto = {};
vm.runInNewContext(`${readFileSync('cursos.js', 'utf8')}\nthis.grade = gradeCurricular;`, contexto);
const aulas = contexto.grade.flatMap((m) => m.aulas).filter((a) => a.status === 'disponivel');

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
});

test('celular: a grade tem as 70 aulas disponíveis', () => {
  expect(aulas).toHaveLength(70);
});

for (const largura of [375, 320]) {
  test.describe(`${largura} px`, () => {
    test.use({ viewport: { width: largura, height: 812 } });

    for (const aula of aulas) {
      test(`celular ${largura}: aula ${aula.numero} sem rolagem horizontal nem texto cortado`, async ({ page }) => {
        const resposta = await page.goto(`/${aula.pasta.replace(/\/$/, '')}/index.html`);
        expect(resposta.status()).toBe(200);
        await expect(page.locator('h1').first()).toBeVisible();
        const medida = await page.evaluate(() => {
          const raiz = document.documentElement;
          const nome = (el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : ''}`;
          const ox = (el) => getComputedStyle(el).overflowX;
          const rola = (el) => ['auto', 'scroll'].includes(ox(el));
          // Quem está dentro de uma caixa que rola pode passar da borda dela.
          const dentroDeRolavel = (el) => {
            for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (rola(p)) return true;
            return false;
          };
          const todos = [...document.body.querySelectorAll('*')];
          // Passa da borda direita da tela, mesmo que o html ou o body escondam com hidden ou clip.
          const largos = todos
            .filter((el) => el.getBoundingClientRect().right > raiz.clientWidth + 1 && !dentroDeRolavel(el))
            .map(nome);
          // Caixa com overflow-x hidden ou clip cujo conteúdo é mais largo que ela: o texto some.
          // Caixas de 1 px (o .sr-only, só para leitor de tela) ficam fora.
          const cortados = todos
            .filter((el) => ['hidden', 'clip'].includes(ox(el)) && el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1)
            .map(nome);
          // Caixa que rola por dentro precisa receber o foco do teclado.
          const semTeclado = todos
            .filter((el) => rola(el) && el.scrollWidth > el.clientWidth + 1 && el.tabIndex < 0)
            .map(nome);
          return { scrollWidth: raiz.scrollWidth, clientWidth: raiz.clientWidth, largos, cortados, semTeclado };
        });
        expect(medida.scrollWidth, 'a página rola para o lado').toBe(medida.clientWidth);
        expect(medida.largos.slice(0, 5), 'passam da borda da tela').toEqual([]);
        expect(medida.cortados.slice(0, 5), 'caixa com overflow hidden ou clip corta o conteúdo').toEqual([]);
        expect(medida.semTeclado.slice(0, 5), 'caixa com rolagem precisa de tabindex="0"').toEqual([]);
      });
    }
  });
}
