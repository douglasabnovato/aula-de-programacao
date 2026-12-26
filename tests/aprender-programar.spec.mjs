import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

// Aprender Programar no celular e pelo teclado: filtros inteiros, foco à vista e cartões que abrem por um botão.
// A CI não baixa projetos/: lá estes testes são pulados.
test.beforeEach(async ({ context, page }) => {
  test.skip(!existsSync('projetos/projects.json'), 'a pasta projetos/ não veio neste checkout');
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

const abrir = (page) => page.goto('/projetos/projects/aprender-programar/index.html');
const NOMES = ['Todos', 'HTML', 'CSS', 'JavaScript', 'Iniciante', 'Intermediário', 'Avançado'];

for (const width of [320, 375, 1280]) {
  test(`a ${width} px, os 7 filtros cabem na tela, com 44 px de altura, e a página não rola para o lado`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await abrir(page);
    const caixas = await page.locator('.filter-btn').evaluateAll((els) => els.map((e) => {
      const { left, right, height } = e.getBoundingClientRect();
      return { nome: e.textContent, left, right, height };
    }));
    expect(caixas.map((c) => c.nome)).toEqual(NOMES);
    const ruins = caixas.filter((c) => c.left < 0 || c.right > width || c.height < 44);
    expect(ruins).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`a ${width} px, o texto de cada cartão aberto aparece até o fim`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await abrir(page);
    const cortados = [];
    for (const cartao of await page.locator('.card').all()) {
      await cartao.locator('.card-title').click();
      await expect(cartao).toHaveClass(/open/);
      /* A versão antiga abria em 0,5 s: a medida espera a altura parar */
      await page.waitForTimeout(600);
      const falta = await cartao.locator('.card-content').evaluate((e) => e.scrollHeight - e.clientHeight);
      if (falta > 1) cortados.push(`${await cartao.locator('.card-title').textContent()}: ${falta} px`);
    }
    expect(cortados).toEqual([]);
  });
}

test('o Tab mostra o foco nos 7 filtros e no primeiro cartão', async ({ page }) => {
  await abrir(page);
  const vistos = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    vistos.push(await page.evaluate(() => {
      const e = document.activeElement;
      const { outlineStyle, outlineWidth } = getComputedStyle(e);
      return { nome: e.textContent.trim(), visivel: outlineStyle === 'solid' && parseFloat(outlineWidth) >= 3 };
    }));
  }
  expect(vistos.filter((v) => !v.visivel)).toEqual([]);
  expect(vistos.map((v) => v.nome)).toEqual([...NOMES, 'HTML: O Básico para Começar']);
});

test('o filtro escolhido é anunciado e mostra só os cartões do assunto', async ({ page }) => {
  await abrir(page);
  const grupo = page.getByRole('group', { name: 'Filtrar os textos por assunto ou nível' });
  await expect(grupo.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');
  await grupo.getByRole('button', { name: 'Avançado' }).click();
  await expect(grupo.locator('[aria-pressed=true]')).toHaveText(['Avançado']);
  await expect(page.locator('.card:visible')).toHaveCount(3);
});

for (const tecla of ['Enter', 'Space']) {
  test(`o cartão abre e fecha com ${tecla}, por um botão, e um só fica aberto`, async ({ page }) => {
    await abrir(page);
    await expect(page.locator('article[aria-expanded]')).toHaveCount(0);
    const primeiro = page.getByRole('button', { name: 'HTML: O Básico para Começar' });
    const segundo = page.getByRole('button', { name: 'CSS: Estilizando seu Primeiro Site' });
    const texto = page.getByRole('heading', { name: 'Tags e Atributos: os Blocos de Construção' });
    await expect(primeiro).toHaveAttribute('aria-expanded', 'false');
    await expect(texto).toBeHidden();
    await primeiro.press(tecla);
    await expect(primeiro).toHaveAttribute('aria-expanded', 'true');
    await expect(texto).toBeVisible();
    await segundo.press(tecla);
    await expect(primeiro).toHaveAttribute('aria-expanded', 'false');
    await segundo.press(tecla);
    await expect(segundo).toHaveAttribute('aria-expanded', 'false');
  });
}

test('com o mouse, o clique em qualquer ponto do cartão ainda abre', async ({ page }) => {
  await abrir(page);
  const cartao = page.locator('.card').first();
  await cartao.locator('.card-description').click();
  await expect(cartao.locator('.card-content h4').first()).toBeVisible();
});

for (const width of [320, 1280]) {
  test(`axe sem violações a ${width} px, com um cartão aberto`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await abrir(page);
    await page.locator('.card-title').first().click();
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('iframe').analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
  });
}

test('nenhum texto mostra asterisco duplo nem crase soltos', async ({ page }) => {
  await abrir(page);
  const soltos = await page.evaluate(() => {
    const achados = [];
    const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (andar.nextNode()) {
      const no = andar.currentNode;
      if (!no.parentElement.closest('pre, script, style') && /\*\*|`/.test(no.data)) achados.push(no.data.trim().replace(/\s+/g, ' '));
    }
    return achados;
  });
  expect(soltos).toEqual([]);
});
