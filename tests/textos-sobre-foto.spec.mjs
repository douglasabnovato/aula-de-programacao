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
  const { cor, clip } = await texto.evaluate((el) => {
    const faixa = document.createRange();
    faixa.selectNodeContents(el);
    const { x, y, width, height } = faixa.getBoundingClientRect();
    return { cor: getComputedStyle(el).color, clip: { x, y, width, height } };
  });
  const esconder = await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; transition: none !important; }' });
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

// Mede todos os textos do seletor e devolve só os fracos, para a falha dizer quais são
async function fracos(page, seletor, minimo) {
  const lista = [];
  await expect(page.locator(seletor).first()).toBeVisible();
  for (const texto of await page.locator(seletor).filter({ visible: true }).all()) {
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
