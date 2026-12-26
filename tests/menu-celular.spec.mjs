import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

// O menu das aulas no celular: a instrução vale em qualquer tela, o botão tem nome e o menu fechado sai do Tab.
// A CI não baixa aula-experimental/: lá só a página inicial é testada.
const PAGINAS = ['/', '/aula-experimental/playlist-1/index.html'];

for (const caminho of PAGINAS) {
  test.describe(caminho, () => {
    test.beforeEach(async ({ context, page }) => {
      test.skip(caminho !== '/' && !existsSync(`.${caminho}`), 'a pasta não veio neste checkout');
      await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(caminho);
    });

    test('a instrução não depende do lado da tela', async ({ page }) => {
      await expect(page.locator('#welcomeView')).toContainText('Use o menu das aulas');
      await expect(page.locator('body')).not.toContainText('menu lateral esquerdo');
    });

    test('o botão tem nome, 44 px e diz se o menu está aberto', async ({ page }) => {
      const botao = page.getByRole('button', { name: 'Menu das aulas' });
      const caixa = await botao.boundingBox();
      expect(Math.min(caixa.width, caixa.height)).toBeGreaterThanOrEqual(44);
      await expect(botao).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('link', { name: /Início/ })).toBeHidden();
      await botao.press('Enter');
      await expect(botao).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('link', { name: /Início/ })).toBeVisible();
      await page.locator('#sidebarOverlay').click({ position: { x: 350, y: 400 } });
      await expect(botao).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('link', { name: /Início/ })).toBeHidden();
    });

    test('com o menu fechado, o Tab não entra nele', async ({ page }) => {
      const dentro = [];
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab');
        dentro.push(await page.evaluate(() => !!document.activeElement.closest('#appSidebar')));
      }
      expect(dentro).not.toContain(true);
    });

    test('no computador, o menu aparece sem o botão', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await expect(page.getByRole('link', { name: /Início/ })).toBeVisible();
      await expect(page.locator('#menuBotao')).toBeHidden();
    });
  });
}
