import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

// O catálogo e a página de entrada de cada projeto: contraste, idioma, texto de imagem,
// nome de campo e de quadro, e caixa que rola pelo teclado.
// As páginas de dentro dos projetos são registro de estudo e ficam de fora (README).
// A CI não baixa projetos/: lá estes testes são pulados. No computador, precisam de rede,
// porque alguns projetos buscam estilo e imagem na internet.
const temProjetos = existsSync('projetos/projects.json');
const lista = temProjetos ? JSON.parse(readFileSync('projetos/projects.json', 'utf8')) : [];
const paginas = ['/projetos/index.html', ...lista.map((p) => `/projetos/${p.path.replace(/^\.\//, '')}`)];
const regras = ['color-contrast', 'html-has-lang', 'html-lang-valid', 'image-alt', 'input-image-alt', 'area-alt', 'role-img-alt', 'svg-img-alt',
  'label', 'select-name', 'frame-title', 'scrollable-region-focusable'];

// O axe aceita qualquer idioma válido; aqui, a página em português tem de dizer que é português.
const EM_INGLES = ['devcast-player', 'internet-periodic-table'].map((p) => `/projetos/projects/${p}/index.html`);

// Onde o axe acusa e a WCAG não pede: marca-d'água de enfeite, e letra com brilho em volta
// (o axe conta o brilho como fundo; sobre o fundo preto, o laranja passa de 4,5).
const EXCECOES = {
  '/projetos/projects/calcados-ecommerce/index.html': ['.hero-bg-text'],
  '/projetos/projects/mini-kanban/index.html': ['.brand h1 > span'],
};

// Os tipos com cor própria na pokedex, e dois sem
const TIPOS = ['steel', 'fire', 'grass', 'electric', 'ice', 'ground', 'rock', 'fairy', 'poison', 'bug', 'dragon', 'psychic', 'flying', 'fighting', 'normal', 'water', 'ghost', 'dark'];

// Páginas que montam a lista depois do carregamento. Sem esperar por ela, o axe media a página
// vazia ou, com o computador ocupado, a lista no meio da entrada animada, e o teste oscilava.
const CHEGA_DEPOIS = {
  '/projetos/projects/meu-predio/index.html': '#directory .card', // 1 s depois, por setTimeout
  '/projetos/projects/pokedex/index.html': '[data-js="pokedex"] .card', // quando a PokéAPI responde
};

test('o catálogo tem os 59 projetos', () => {
  test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
  expect(lista).toHaveLength(59);
});

// Foto e vídeo de outro site não mudam o que estas regras medem, e um site lento travava o teste.
// Eles respondem vazio na hora; o estilo e os scripts de fora continuam vindo da internet.
async function semMidiaDeFora(page) {
  await page.route((url) => /^https?:$/.test(url.protocol) && url.hostname !== '127.0.0.1', (rota) => {
    const tipo = rota.request().resourceType();
    if (tipo === 'image') return rota.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' });
    if (tipo === 'document') return rota.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="pt-BR"><title>Vídeo</title></html>' });
    return tipo === 'media' ? rota.abort() : rota.continue();
  });
}

for (const pagina of paginas) {
  test(`acessibilidade da entrada: ${pagina}`, async ({ page }) => {
    test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
    await semMidiaDeFora(page);
    // A PokéAPI responde aqui mesmo: o teste não depende dos 150 pedidos à internet
    await page.route('https://pokeapi.co/**', (rota) => {
      const id = Number(rota.request().url().split('/').pop());
      return rota.fulfill({ json: { id, name: `pokemon-${id}`, types: [{ type: { name: TIPOS[id % TIPOS.length] } }] }, headers: { 'access-control-allow-origin': '*' } });
    });
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      const resposta = await page.goto(pagina, { waitUntil: 'load' });
      expect(resposta.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', EM_INGLES.includes(pagina) ? /^en/ : /^pt(-br)?$/i);
      // Sem o charset na página, quem abre o arquivo do disco vê "programaÃ§Ã£o" (o GitHub Pages esconde o defeito)
      expect(await page.evaluate(() => document.querySelector('meta[charset], meta[http-equiv="Content-Type" i]')?.outerHTML ?? 'sem charset')).toMatch(/utf-8/i);
      expect(await page.locator('body').innerText()).not.toMatch(/[ÃÂ][\u0080-\u00BF]/);
      if (CHEGA_DEPOIS[pagina]) await expect(page.locator(CHEGA_DEPOIS[pagina]).first()).toBeVisible();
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

// A lista ao lado é a entrada do conteúdo: tem de abrir sem mouse.
for (const [projeto, item, conteudo] of [
  ['treinar-js', '#menu-desafio-2', '#code-content'],
  ['aulas-fundamentais', '#menu-desafio-2', '#code-content'],
  ['ligadajustica', '[data-hero="Superman"]', '#content'],
]) {
  for (const tecla of ['Enter', 'Space']) {
    test(`em ${projeto}, a tecla ${tecla} abre um item da lista`, async ({ page }) => {
      test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
      await page.goto(`/projetos/projects/${projeto}/index.html`);
      const alvo = page.locator(item);
      const antes = await page.locator(conteudo).innerText();
      for (let i = 0; i < 10 && !(await alvo.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
      await expect(alvo).toBeFocused();
      await expect(alvo).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press(tecla);
      await expect.poll(() => page.locator(conteudo).innerText()).not.toBe(antes);
      await expect(alvo).toHaveAttribute('aria-current', 'true');
    });
  }
}

test('em aulas-fundamentais, o quadro da aula aberta tem título para o leitor de tela', async ({ page }) => {
  test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
  await page.goto('/projetos/projects/aulas-fundamentais/index.html');
  await page.locator('#menu-desafio-2').click();
  // Este quadro nasce no main.js ao abrir a aula: não é o <iframe> que já vem no HTML
  await expect(page.locator('#dynamic-lesson-frame')).toHaveAttribute('src', 'aulas/aula2/index.html');
  await expect(page.locator('#dynamic-lesson-frame')).toHaveAttribute('title', /\S/);
});

for (const projeto of ['treinar-js', 'aulas-fundamentais']) {
  test(`em ${projeto}, todo botão da lista chama uma função que existe`, async ({ page }) => {
    test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
    await page.goto(`/projetos/projects/${projeto}/index.html`);
    await expect(page.locator('.sidebar-nav button').first()).toBeVisible();
    const semFuncao = await page.locator('.sidebar-nav button').evaluateAll((botoes) => botoes
      .filter((b) => b.hasAttribute('onclick')) // sem onclick, o botão pode usar addEventListener
      .map((b) => b.getAttribute('onclick').match(/^\w+/)?.[0])
      .filter((nome) => typeof window[nome] !== 'function'));
    expect(semFuncao).toEqual([]);
  });
}

test('em ligadajustica, o Home já abre anunciado como o item atual', async ({ page }) => {
  test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
  await page.goto('/projetos/projects/ligadajustica/index.html');
  await expect(page.locator('.menu-item[aria-current="true"]')).toHaveAccessibleName('Home');
  await page.locator('[data-hero="Batman"]').click();
  await expect(page.locator('.menu-item[aria-current="true"]')).toHaveAccessibleName('Batman');
});

test('em aprender-programar, a página abre sem pedir imagem a outro site', async ({ page }) => {
  test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
  const deFora = [];
  page.on('request', (r) => { if (r.frame() === page.mainFrame() && r.resourceType() === 'image' && !r.url().startsWith('http://127.0.0.1')) deFora.push(r.url()); });
  await page.goto('/projetos/projects/aprender-programar/index.html');
  const capas = page.locator('.card-thumbnail');
  await expect(capas).toHaveCount(12);
  expect(await capas.evaluateAll((imgs) => imgs.every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
  expect(deFora).toEqual([]);
});
