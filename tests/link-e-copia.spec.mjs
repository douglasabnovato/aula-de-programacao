import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';

// Quem compartilha o link lê estas marcas sem rodar JavaScript: a imagem precisa de endereço completo
test('o cartão do link tem endereço completo e a imagem existe', async ({ page }) => {
  await page.goto('/');
  const imagem = await page.locator('meta[property="og:image"]').getAttribute('content');
  const site = await page.locator('meta[property="og:url"]').getAttribute('content');
  expect(imagem).toBe(`${site}assets/cartao.jpg`);
  expect(site).toBe('https://douglasabnovato.github.io/aula-de-programacao/');
});

// A CI não baixa projetos/: a página vem do próprio Git, e o teste roda lá também
const COPIA = 'projetos/projects/dev-em-dobro/landing-page/index.html';
test('a cópia da página Dev em Dobro não carrega rastreio nem envia formulário', async ({ page }) => {
  const html = execFileSync('git', ['show', `HEAD:${COPIA}`], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  const pedidos = [];
  // Um pedido barrado pela política da página não chega aqui
  await page.route('**/*', (r) => {
    const url = new URL(r.request().url());
    if (url.pathname === `/${COPIA}`) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    if (url.hostname !== '127.0.0.1') pedidos.push(url.hostname);
    return r.abort();
  });
  await page.goto(`/${COPIA}`);
  await expect(page.getByRole('note')).toContainText('não enviam nada');
  const endereco = page.url();
  const formularios = await page.evaluate(() => { [...document.forms].forEach((f) => f.submit()); return document.forms.length; });
  expect(formularios).toBeGreaterThan(0);
  await page.waitForTimeout(500);
  expect(page.url()).toBe(endereco);
  // Só a aparência vem de fora: folhas de estilo, fontes e imagens da própria escola
  expect(pedidos.filter((h) => !['devemdobro.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(h))).toEqual([]);
  expect(html).not.toMatch(/wa\.me\/|llimages/);
});
