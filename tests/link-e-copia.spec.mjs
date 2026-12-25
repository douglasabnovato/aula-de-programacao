import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

// Quem compartilha o link lê estas marcas sem rodar JavaScript: a imagem precisa de endereço completo
test('o cartão do link tem endereço completo e a imagem existe', async ({ page }) => {
  await page.goto('/');
  const imagem = await page.locator('meta[property="og:image"]').getAttribute('content');
  const site = await page.locator('meta[property="og:url"]').getAttribute('content');
  expect(imagem).toBe(`${site}assets/cartao.jpg`);
  expect(site).toBe('https://douglasabnovato.github.io/aula-de-programacao/');
});

// A CI não baixa projetos/: lá este teste é pulado
const COPIA = 'projetos/projects/dev-em-dobro/landing-page/index.html';
test('a cópia da página Dev em Dobro não carrega rastreio nem envia formulário', async ({ page }) => {
  test.skip(!existsSync(COPIA), 'projetos/ fora do checkout');
  const fora = [];
  page.on('request', (r) => { if (/facebook|googletagmanager|cloudflareinsights|paginas\.rocks/.test(r.url())) fora.push(r.url()); });
  await page.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await page.goto(`/${COPIA}`);
  await expect(page.getByRole('note')).toContainText('não enviam nada');
  const endereco = page.url();
  await page.evaluate(() => document.querySelectorAll('form').forEach((f) => f.submit()));
  await page.waitForTimeout(500);
  expect(page.url()).toBe(endereco);
  expect(fora).toEqual([]);
  expect(readFileSync(COPIA, 'utf8')).not.toContain('wa.me/');
});
