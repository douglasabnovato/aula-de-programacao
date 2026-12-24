import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

// O catálogo e a página de entrada de cada projeto: contraste, idioma e texto de imagem.
// As páginas de dentro dos projetos são registro de estudo e ficam de fora (README).
// A CI não baixa projetos/: lá estes testes são pulados. No computador, precisam de rede,
// porque alguns projetos buscam estilo e imagem na internet.
const temProjetos = existsSync('projetos/projects.json');
const lista = temProjetos ? JSON.parse(readFileSync('projetos/projects.json', 'utf8')) : [];
const paginas = ['/projetos/index.html', ...lista.map((p) => `/projetos/${p.path.replace(/^\.\//, '')}`)];
const regras = ['color-contrast', 'html-has-lang', 'html-lang-valid', 'image-alt', 'input-image-alt', 'area-alt', 'role-img-alt', 'svg-img-alt'];

// Onde o axe acusa e a WCAG não pede: marca-d'água de enfeite, e letra com brilho em volta
// (o axe conta o brilho como fundo; sobre o fundo preto, o laranja passa de 4,5).
const EXCECOES = {
  '/projetos/projects/calcados-ecommerce/index.html': ['.hero-bg-text'],
  '/projetos/projects/mini-kanban/index.html': ['.brand h1 > span'],
};

test('o catálogo tem os 59 projetos', () => {
  test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
  expect(lista).toHaveLength(59);
});

for (const pagina of paginas) {
  test(`contraste, idioma e texto de imagem: ${pagina}`, async ({ page }) => {
    test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      const resposta = await page.goto(pagina, { waitUntil: 'load' });
      expect(resposta.status()).toBe(200);
      // Leva ao fim as entradas animadas: no meio delas, o axe mede um tom que ninguém lê
      await page.waitForTimeout(300);
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
      await page.evaluate(() => document.getAnimations().forEach((a) => {
        if (a.effect?.getComputedTiming().endTime !== Infinity) a.finish();
      }));
      let axe = new AxeBuilder({ page }).withRules(regras);
      for (const seletor of EXCECOES[pagina] ?? []) axe = axe.exclude(seletor);
      const { violations } = await axe.analyze();
      expect(violations.map((v) => `${width} px, ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    }
  });
}
