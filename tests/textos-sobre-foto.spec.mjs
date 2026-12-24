import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

// Textos sobre foto, vídeo ou degradê: o axe não mede estes. Aqui a tela é fotografada sem as letras,
// e vale o ponto do fundo com menos contraste.
// A CI não baixa projetos/: lá estes testes são pulados. No computador, dois projetos buscam imagem na internet.
const temProjetos = existsSync('projetos/projects.json');
const LARGURAS = [375, 1280];

async function piorContraste(page, texto) {
  await texto.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  // Termina as animações: meio apagado, o texto daria outra conta
  await page.evaluate(() => document.getAnimations().forEach((a) => {
    if (a.effect?.getComputedTiming().endTime === Infinity) a.pause();
    else a.finish();
  }));
  await expect.poll(() => texto.evaluate((el) => {
    let opacidade = 1;
    for (let pai = el; pai; pai = pai.parentElement) opacidade *= Number(getComputedStyle(pai).opacity);
    return opacidade;
  }), 'o texto aparece por inteiro').toBe(1);
  const { cor, clip } = await texto.evaluate((el) => {
    const faixa = document.createRange();
    faixa.selectNodeContents(el);
    const letras = faixa.getBoundingClientRect();
    const { left: x, top: y, right } = letras;
    // Texto cortado com reticências: as linhas escondidas passam da caixa e não contam
    const fim = getComputedStyle(el).overflowY === 'hidden' ? Math.min(letras.bottom, el.getBoundingClientRect().bottom) : letras.bottom;
    return { cor: getComputedStyle(el).webkitTextFillColor, clip: { x, y, width: right - x, height: fim - y } };
  });
  const esconder = await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; transition: none !important; }' });
  const foto = (await page.screenshot({ clip })).toString('base64');
  await esconder.evaluate((el) => el.remove());
  return page.evaluate(async ([png, corTexto]) => {
    const imagem = new Image();
    imagem.src = `data:image/png;base64,${png}`;
    await imagem.decode();
    const tela = document.createElement('canvas');
    tela.width = imagem.width;
    tela.height = imagem.height;
    const ctx = tela.getContext('2d', { willReadFrequently: true });
    const luz = (r, g, b) => [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
      .reduce((soma, v, i) => soma + v * [0.2126, 0.7152, 0.0722][i], 0);
    ctx.fillStyle = corTexto;
    ctx.fillRect(0, 0, 1, 1);
    const letra = luz(...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
    ctx.drawImage(imagem, 0, 0);
    const pontos = ctx.getImageData(0, 0, tela.width, tela.height).data;
    let pior = Infinity;
    for (let i = 0; i < pontos.length; i += 4) {
      const fundo = luz(pontos[i], pontos[i + 1], pontos[i + 2]);
      pior = Math.min(pior, (Math.max(letra, fundo) + 0.05) / (Math.min(letra, fundo) + 0.05));
    }
    return pior;
  }, [foto, cor]);
}

// Letra grande na WCAG: 24 px, ou 18,66 px em negrito
const letraGrande = (texto) => texto.evaluate((el) => {
  const { fontSize, fontWeight } = getComputedStyle(el);
  return parseFloat(fontSize) >= 24 || (parseFloat(fontSize) >= 18.66 && Number(fontWeight) >= 700);
});

// Mede todos os textos do seletor e devolve só os fracos, para a falha dizer quais são
async function fracos(page, seletor, minimo) {
  const lista = [];
  await expect(page.locator(seletor).first()).toBeVisible();
  for (const texto of await page.locator(seletor).filter({ visible: true }).all()) {
    if (minimo < 4.5) expect(await letraGrande(texto), 'o mínimo 3 só vale em letra grande').toBe(true);
    const valor = await piorContraste(page, texto);
    if (!(valor >= minimo)) lista.push(`${(await texto.innerText()).trim()}: ${valor.toFixed(2)}`);
  }
  return lista;
}

const abrir = async (page, projeto, width) => {
  await page.setViewportSize({ width, height: 812 });
  await page.goto(projeto ? `/projetos/projects/${projeto}/index.html` : '/projetos/index.html', { waitUntil: 'load' });
};

test.beforeEach(() => test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout'));

for (const width of LARGURAS) {
  test(`catálogo: textos dos projetos em destaque, a ${width} px`, async ({ page }) => {
    await abrir(page, '', width);
    expect(await fracos(page, '.project-card.featured :is(.badge, p)', 4.5)).toEqual([]);
  });

  test(`calculadora e desafios-codigo: botão AC e subtítulo, a ${width} px`, async ({ page }) => {
    await abrir(page, 'calculadora', width);
    expect(await fracos(page, 'button[data-action="clear"]', 4.5)).toEqual([]);
    await abrir(page, 'desafios-codigo', width);
    expect(await fracos(page, '.subtitle', 4.5)).toEqual([]);
  });

  test(`dev-em-dobro: nome e descrição dos 5 personagens, a ${width} px`, async ({ page }) => {
    await abrir(page, 'dev-em-dobro', width);
    await expect(page.locator('.botao')).toHaveCount(5);
    for (const botao of await page.locator('.botao').all()) {
      await botao.click();
      await page.locator('.personagem.selecionado img').evaluate((img) => img.decode());
      expect(await fracos(page, '.personagem.selecionado .nome-personagem', 3)).toEqual([]);
      expect(await fracos(page, '.personagem.selecionado .descricao', 4.5)).toEqual([]);
    }
  });

  test(`ligadajustica: descrição sobre a foto de cada personagem, a ${width} px`, async ({ page }) => {
    await abrir(page, 'ligadajustica', width);
    for (const botao of await page.locator('.menu-item').all()) {
      await botao.click();
      await page.locator('.carousel-bg img.active').first().evaluate((img) => img.decode());
      expect(await fracos(page, '#content p', 4.5)).toEqual([]);
    }
  });

  test(`onepiece: textos legíveis até sobre um quadro branco do vídeo, a ${width} px`, async ({ page }) => {
    await abrir(page, 'onepiece', width);
    await page.locator('#hero-video').evaluate((video) => {
      video.replaceChildren();
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
      video.style.background = '#fff';
    });
    expect(await fracos(page, ':is(.hero-eyebrow, .hero-sub)', 4.5)).toEqual([]);
  });

  test(`pokedex: título e tipos, a ${width} px`, async ({ page }) => {
    await page.route('**/api/v2/pokemon/**', (rota) => {
      const id = Number(rota.request().url().match(/(\d+)\/?$/)?.[1] ?? 1);
      const tipos = ['poison', 'bug', 'fighting', 'grass', 'fire', 'water', 'electric', 'ground', 'rock', 'psychic', 'dragon', 'fairy', 'flying', 'normal'];
      rota.fulfill({ json: { id, name: `pokemon ${id}`, types: [{ type: { name: tipos[id % tipos.length] } }] } });
    });
    await abrir(page, 'pokedex', width);
    expect(await fracos(page, 'h1', 3)).toEqual([]);
    expect(await fracos(page, '.card:nth-child(-n+14) .card-subtitle', 4.5)).toEqual([]);
  });

  test(`slide-show: setas sobre a foto e legíveis em qualquer foto, a ${width} px`, async ({ page }) => {
    await page.route('https://www.w3schools.com/**', (rota) => rota.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="350"><rect width="1000" height="350" fill="#fff"/></svg>',
    }));
    await abrir(page, 'slide-show', width);
    const slide = await page.locator('.mySlides').filter({ visible: true }).boundingBox();
    for (const seta of ['.prev', '.next']) {
      const caixa = await page.locator(seta).boundingBox();
      expect(caixa.y, `${seta} começa na foto`).toBeGreaterThanOrEqual(slide.y);
      expect(caixa.y + caixa.height, `${seta} termina na foto`).toBeLessThanOrEqual(slide.y + slide.height);
    }
    expect(await fracos(page, ':is(.prev, .next, .numbertext)', 4.5)).toEqual([]);
  });
}

test('catálogo: no alto dos cartões em destaque, a foto aparece sem texto por cima', async ({ page }) => {
  for (const width of LARGURAS) {
    await abrir(page, '', width);
    const folgas = await page.locator('.project-card.featured').evaluateAll((cartoes) => cartoes.map((c) =>
      Math.min(...[...c.children].map((el) => el.getBoundingClientRect().top)) - c.getBoundingClientRect().top));
    expect(folgas.length).toBeGreaterThan(0);
    for (const folga of folgas) expect(folga, `a ${width} px`).toBeGreaterThanOrEqual(56);
  }
});

test('catálogo: a faixa dos cartões em destaque mostra algo da foto, e não só um fundo liso', async ({ page }) => {
  for (const width of [...LARGURAS, 700]) {
    await abrir(page, '', width);
    await page.waitForLoadState('networkidle');
    for (const cartao of await page.locator('.project-card.featured').all()) {
      await cartao.scrollIntoViewIfNeeded();
      const { x, y, width: largura } = await cartao.boundingBox();
      const { altura, texto } = await cartao.evaluate((c) => ({
        altura: parseFloat(getComputedStyle(c, '::before').height),
        texto: c.querySelector('.project-card__topo').getBoundingClientRect().top - c.getBoundingClientRect().top,
      }));
      // A faixa acompanha a largura do cartão, e o texto começa abaixo dela
      expect(largura / altura, `proporção da faixa a ${width} px`).toBeCloseTo(300 / 56, 0);
      expect(texto, `texto abaixo da faixa a ${width} px`).toBeGreaterThan(altura);
      const foto = (await page.screenshot({ clip: { x: x + 16, y: y + 4, width: largura - 32, height: altura - 8 } })).toString('base64');
      // Parte dos pontos que se destaca do tom mais comum da faixa
      const parte = await page.evaluate(async (png) => {
        const imagem = new Image();
        imagem.src = `data:image/png;base64,${png}`;
        await imagem.decode();
        const tela = document.createElement('canvas');
        tela.width = imagem.width;
        tela.height = imagem.height;
        const ctx = tela.getContext('2d');
        ctx.drawImage(imagem, 0, 0);
        const { data } = ctx.getImageData(0, 0, tela.width, tela.height);
        const tons = [];
        for (let i = 0; i < data.length; i += 4) tons.push(Math.round((data[i] + data[i + 1] + data[i + 2]) / 3));
        const conta = tons.reduce((c, t) => c.set(t, (c.get(t) ?? 0) + 1), new Map());
        const comum = [...conta].sort((a, b) => b[1] - a[1])[0][0];
        return tons.filter((t) => Math.abs(t - comum) > 40).length / tons.length;
      }, foto);
      expect(parte, `${await cartao.getAttribute('data-slug')}, a ${width} px`).toBeGreaterThan(0.02);
    }
  }
});

test('ligadajustica: a 375 px, cada item do menu aparece inteiro com o foco', async ({ page }) => {
  await abrir(page, 'ligadajustica', 375);
  const itens = await page.locator('.menu-item').all();
  expect(itens.length).toBe(10);
  await itens[0].focus();
  for (const item of itens) {
    await expect(item).toBeFocused();
    await expect(item).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Tab');
  }
});
