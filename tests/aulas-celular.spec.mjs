import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Critério 8 do docs/MVP.md (#43): cada aula com status "disponivel" em
// cursos.js abre no celular (375 × 812 px) sem rolagem horizontal da página.
// Bloco de código pode rolar dentro da própria caixa, desde que dê para chegar
// nele pelo teclado (tabindex="0"). Fontes da web e vídeos externos ficam bloqueados.

const contexto = {};
vm.runInNewContext(`${readFileSync('cursos.js', 'utf8')}\nthis.grade = gradeCurricular;`, contexto);
const aulas = contexto.grade.flatMap((m) => m.aulas).filter((a) => a.status === 'disponivel');

test.use({ viewport: { width: 375, height: 812 } });

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
});

test('celular: a grade tem as 70 aulas disponíveis', () => {
  expect(aulas).toHaveLength(70);
});

for (const aula of aulas) {
  test(`celular: aula ${aula.numero} sem rolagem horizontal`, async ({ page }) => {
    const resposta = await page.goto(`/${aula.pasta.replace(/\/$/, '')}/index.html`);
    expect(resposta.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    const medida = await page.evaluate(() => {
      const raiz = document.documentElement;
      // Quem passa da borda direita, para a mensagem do teste apontar o culpado.
      const largos = [...document.body.querySelectorAll('*')]
        .filter((el) => el.getBoundingClientRect().right > raiz.clientWidth + 1)
        .filter((el) => !el.closest('pre'))
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(' ')[0]}` : ''}`);
      const presSemTeclado = [...document.querySelectorAll('pre')]
        .filter((pre) => pre.scrollWidth > pre.clientWidth && pre.tabIndex < 0).length;
      return { scrollWidth: raiz.scrollWidth, clientWidth: raiz.clientWidth, largos, presSemTeclado };
    });
    expect(medida.scrollWidth, `passam da tela: ${medida.largos.join(', ')}`).toBe(medida.clientWidth);
    expect(medida.presSemTeclado, 'bloco de código com rolagem precisa de tabindex="0"').toBe(0);
  });
}
