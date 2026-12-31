/* Troca de tela do painel: aula que responde atrasada (#67), endereço #projetos (#68) e Aula Experimental pelo teclado (#69) */
import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

const quadro = (page) => page.frameLocator('#aulaFrame').locator('h1');

/* Cada aula responde com o próprio número; a aula 1 só responde quando o teste manda */
async function aulaUmAtrasada(page, resposta) {
  let soltar;
  const espera = new Promise((ok) => { soltar = ok; });
  await page.route('**/modulo-*/**', async (rota) => {
    const numero = /aula-(\d+)-/.exec(rota.request().url())[1];
    if (numero === '1' && rota.request().method() === 'HEAD') {
      await espera;
      return resposta(rota);
    }
    return rota.fulfill({ contentType: 'text/html', body: `<h1>Aula ${numero}</h1>` });
  });
  await page.goto('/');
  await page.getByRole('button', { name: /aulas publicadas/ }).first().click();
  await page.getByRole('link', { name: /^Aula 1: / }).first().click();
  return async () => {
    // O Chromium pode encerrar o HEAD simulado, sem corpo, com requestfailed mesmo depois da resposta: vale o que vier primeiro
    const doHead = (r) => r.method() === 'HEAD' && /aula-1-/.test(r.url());
    const chegou = Promise.race([page.waitForEvent('requestfinished', doHead), page.waitForEvent('requestfailed', doHead)]);
    soltar();
    await chegou;
    await page.waitForTimeout(200);
  };
}
const certo = (rota) => rota.fulfill({ contentType: 'text/html', body: '' });
const falha = (rota) => rota.abort();

for (const [nome, resposta] of [['sucesso', certo], ['falha', falha]]) {
  test(`a aula 2 fica na tela quando a aula 1 responde depois, com ${nome} (#67)`, async ({ page }) => {
    const soltar = await aulaUmAtrasada(page, resposta);
    await page.getByRole('link', { name: /^Aula 2: / }).first().click();
    await expect(quadro(page)).toHaveText('Aula 2');
    await soltar();
    await expect(quadro(page)).toHaveText('Aula 2');
    await expect(page.locator('#erroAulaView')).toBeHidden();
    await expect(page).toHaveURL(/#aula-2$/);
    await expect(page.locator('.aulas-sublist a.ativo')).toHaveAttribute('data-aula', '2');
  });

  test(`quem volta ao Início continua no Início quando a aula 1 responde depois, com ${nome} (#67)`, async ({ page }) => {
    const soltar = await aulaUmAtrasada(page, resposta);
    await page.goBack();
    await expect(page.locator('#welcomeView')).toBeVisible();
    await soltar();
    await expect(page.locator('#welcomeView')).toBeVisible();
    await expect(page.locator('#aulaFrame')).toBeHidden();
    await expect(page.locator('#erroAulaView')).toBeHidden();
  });
}

test('Esc com a aula ainda carregando volta ao Início, e a resposta atrasada não abre a aula', async ({ page }) => {
  const soltar = await aulaUmAtrasada(page, certo);
  await expect(page).toHaveURL(/#aula-1$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#welcomeView')).toBeVisible();
  await soltar();
  await expect(page.locator('#welcomeView')).toBeVisible();
  await expect(page.locator('#aulaFrame')).toBeHidden();
  await expect(page).not.toHaveURL(/#aula-1$/);
});

async function noCatalogo(page) {
  await expect(page).toHaveURL(/#projetos$/);
  await expect(page.locator('#aulaFrame')).toBeVisible();
  await expect(page.locator('#welcomeView')).toBeHidden();
  await expect(page.locator('#menu-projetos')).toHaveClass(/ativo/);
  await expect.poll(() => page.locator('#aulaFrame').evaluate((q) => q.contentWindow.location.pathname)).toBe('/projetos/index.html');
}

test('o endereço #projetos abre o catálogo, e recarregar continua nele (#68)', async ({ page, context }) => {
  await servirDoGit(context); // a CI não baixa projetos/
  await page.goto('/#projetos');
  await noCatalogo(page);
  await page.reload();
  await noCatalogo(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#welcomeView')).toBeVisible();
});

test('Voltar e Avançar passam por #projetos e pela aula, uma tela por vez (#68)', async ({ page, context }) => {
  await servirDoGit(context); // a CI não baixa projetos/
  await page.route('**/modulo-*/**', (r) => r.fulfill({ contentType: 'text/html', body: `<h1>Aula ${/aula-(\d+)-/.exec(r.request().url())[1]}</h1>` }));
  await page.goto('/');
  await page.locator('#menu-projetos').locator('a, button').first().click();
  await noCatalogo(page);
  await page.getByRole('button', { name: /aulas publicadas/ }).first().click();
  await page.getByRole('link', { name: /^Aula 2: / }).first().click();
  await expect(quadro(page)).toHaveText('Aula 2');
  await page.goBack();
  await noCatalogo(page);
  await page.goBack();
  await expect(page.locator('#welcomeView')).toBeVisible();
  await page.goForward();
  await noCatalogo(page);
  await page.goForward();
  await expect(page).toHaveURL(/#aula-2$/);
  await expect(quadro(page)).toHaveText('Aula 2');
});

/* Anda com Tab até o elemento receber o foco */
async function tabAte(page, alvo) {
  await alvo.waitFor();
  for (let i = 0; i < 60; i += 1) {
    if (await alvo.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('60 Tabs não chegaram ao elemento');
}

test('do menu ao vídeo só com o teclado, com foco visível e nomes completos (#69)', async ({ page }) => {
  await page.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: '' }));
  await page.goto('/');
  await tabAte(page, page.locator('#menu-experimental .modulo-toggle'));
  await page.keyboard.press('Enter');
  await tabAte(page, page.getByRole('link', { name: 'Playlist 1 - Hack Dev' }));
  await page.keyboard.press('Enter');
  const titulo = await page.evaluate(() => playlistHackDev.titulo);
  const cartao = page.getByRole('button', { name: `Acessar Grid de Aulas: ${titulo}`, exact: true });
  await tabAte(page, cartao);
  await expect(cartao).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');

  const aulas = await page.evaluate(() => playlistHackDev.aulas.map((a) => `Aula ${a.numero}: ${a.titulo}`));
  expect(aulas).toHaveLength(6);
  for (const nome of aulas) {
    const video = page.locator('#videosGrid').getByRole('button', { name: nome, exact: true });
    await tabAte(page, video);
    await expect(video).toHaveCSS('outline-style', 'solid');
  }
  await page.keyboard.press('Space');
  await expect(page.locator('#playerView')).toBeVisible();
  await expect(page.locator('#playerAulaTitle')).toHaveText(aulas[5].replace(/^Aula \d+: /, ''));

  await tabAte(page, page.getByRole('button', { name: '← Voltar para a Trilha' }));
  await page.keyboard.press('Enter');
  await tabAte(page, page.getByRole('button', { name: aulas[0], exact: true }));
});

test('o clique na imagem do cartão continua abrindo a playlist e o vídeo (#69)', async ({ page }) => {
  await page.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: '' }));
  await page.goto('/');
  await page.locator('#menu-experimental .modulo-toggle').click();
  await page.getByRole('link', { name: 'Playlist 1 - Hack Dev' }).click();
  await page.locator('.playlist-card img').click();
  await page.locator('.video-card img').nth(2).click();
  await expect(page.locator('#playerAulaBadge')).toHaveText('Aula 3');
});
/* fim de troca-de-tela.spec.mjs */
