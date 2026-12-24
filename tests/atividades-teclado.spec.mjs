import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readdirSync } from 'node:fs';

// WCAG 2.1.1: nas atividades, o código que não cabe na tela rola também pelo
// teclado. Cada caixa que rola tem nome próprio e foco visível
// (assets/rolagem-teclado.js). A lista vem das pastas: atividade nova entra sozinha.
const pastas = (dir) => readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `${dir}/${d.name}`);
const atividades = pastas('.')
  .filter((m) => m.startsWith('./modulo-'))
  .flatMap(pastas)
  .flatMap((aula) => pastas(aula).filter((d) => d.endsWith('/atividades')))
  .flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.html')).map((f) => `${d.slice(1)}/${f}`));

test.use({ viewport: { width: 375, height: 812 } });

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
});

/* Caixas que rolam por dentro, com o que o teclado e o leitor de tela encontram nelas */
const caixasQueRolam = (page) =>
  page.evaluate(() => {
    const aceita = (v) => ['auto', 'scroll'].includes(v);
    return [...document.querySelectorAll('body *')]
      .filter((el) => {
        const { overflowX, overflowY } = getComputedStyle(el);
        return !el.matches('iframe, textarea, select')
          && ((aceita(overflowX) && el.scrollWidth > el.clientWidth) || (aceita(overflowY) && el.scrollHeight > el.clientHeight));
      })
      .map((el) => {
        el.focus();
        const { outlineStyle, outlineWidth } = getComputedStyle(el);
        return {
          nome: el.getAttribute('aria-label') ?? '',
          papel: el.getAttribute('role') ?? '',
          tab: el.tabIndex >= 0 && el.hasAttribute('tabindex'),
          foco: document.activeElement === el && outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2,
        };
      });
  });

test('as pastas têm atividades para conferir', () => {
  expect(atividades.length).toBeGreaterThanOrEqual(209);
});

for (const atividade of atividades) {
  test(`teclado: ${atividade.slice(1)}`, async ({ page }) => {
    const resposta = await page.goto(atividade);
    expect(resposta.status()).toBe(200);
    // Uma tecla antes, para o navegador mostrar o foco como quem usa o teclado
    await page.keyboard.press('Shift');
    const caixas = await caixasQueRolam(page);
    expect(caixas.filter((c) => !c.tab || !c.foco || !c.papel || !c.nome)).toEqual([]);
    expect(new Set(caixas.map((c) => c.nome)).size, 'cada caixa tem nome próprio').toBe(caixas.length);
    const { violations } = await new AxeBuilder({ page }).withRules(['scrollable-region-focusable', 'aria-allowed-attr', 'aria-prohibited-attr']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

const EXEMPLO = '/modulo-1-fundamentos/aula-10-refatoracao-clean-code/atividades/atividade-2.html';

test('a seta para a direita rola o código em foco', async ({ page }) => {
  await page.goto(EXEMPLO);
  const codigo = page.getByRole('group', { name: /^Código: / }).first();
  for (let i = 0; i < 20 && !(await codigo.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(codigo).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => codigo.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
});

test('código que cabe na tela não vira parada de Tab, e volta a ser quando a tela estreita', async ({ page }) => {
  await page.setViewportSize({ width: 4000, height: 800 });
  await page.goto(EXEMPLO);
  await page.addStyleTag({ content: '.folha { max-width: 4000px !important; }' });
  await page.setViewportSize({ width: 3900, height: 800 });
  await expect(page.locator('pre[tabindex]')).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.locator('pre[tabindex="0"]').first()).toBeVisible();
});
