import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

// A página fica duas pastas abaixo da raiz: logo, ícones, capa da trilha e lista de aulas vêm da raiz do site.
test('a trilha experimental carrega o logo, a capa e o menu das aulas', async ({ context, page }) => {
  await servirDoGit(context);
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const faltando = [];
  const erros = [];
  page.on('response', (r) => { if (r.status() >= 400) faltando.push(new URL(r.url()).pathname); });
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto('/aula-experimental/playlist-1/index.html');
  await page.waitForLoadState('networkidle');
  expect(faltando).toEqual([]);
  expect(erros).toEqual([]);

  const logos = page.getByAltText('ByteClass Logo');
  expect(await logos.count()).toBeGreaterThan(0);
  expect(await logos.evaluateAll((els) => els.filter((e) => !e.naturalWidth).length)).toBe(0);

  await page.locator('.modulo-toggle').first().click();
  await page.locator('.aulas-sublist a:not(.em-construcao)').first().click();
  await expect(page.frameLocator('#aulaFrame').locator('h1').first()).toBeVisible();

  await page.locator('.experimental-btn').click();
  await page.locator('.playlist-card').click();
  await expect(page.locator('.video-card')).toHaveCount(6);
});
