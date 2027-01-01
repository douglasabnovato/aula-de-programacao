/* Projetos que não abrem (#79): o painel avisa e oferece "Tentar de novo", como nas aulas */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

const erro = (page) => page.locator('#erroAulaView');
const quadro = (page) => page.frameLocator('#aulaFrame').locator('h1');

// A CI não baixa projetos/: a página vem do próprio Git
test.beforeEach(async ({ context }) => { await servirDoGit(context); });

/* Enquanto "rede.caiu", o endereço não responde */
async function redeQueCai(page, endereco) {
  const rede = { caiu: true };
  await page.route(endereco, (rota) => (rede.caiu ? rota.abort('internetdisconnected') : rota.fallback()));
  return rede;
}

test('sem internet, os Projetos avisam em português, e tentar de novo abre o catálogo', async ({ page }) => {
  const rede = await redeQueCai(page, '**/projetos/index.html');
  await page.goto('/');
  await page.locator('#menu-projetos button').click();
  await expect(erro(page)).toBeVisible();
  await expect(page.locator('#erroAulaTitulo')).toHaveText('Não foi possível abrir os Projetos');
  await expect(page.locator('#erroAulaSelo')).toHaveText('Projetos indisponíveis');
  await expect(page.locator('#erroAulaMotivo')).toContainText('Sem conexão');
  await expect(page.locator('#erroAulaVoltar')).toHaveText('Voltar ao painel');
  await expect(page.locator('#aulaFrame')).toBeHidden();
  await expect(page.locator('#rastroProjetos')).not.toHaveClass(/ativo/);
  await expect(page.locator('#erroAulaTentar')).toBeFocused();
  await expect(page).toHaveTitle('Os Projetos não abriram | Aula de Programação');
  await expect(page).toHaveURL(/#projetos$/);
  const { violations } = await new AxeBuilder({ page }).include('#erroAulaView').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);

  // A rede segue fora: o aviso volta
  await page.keyboard.press('Enter');
  await expect(erro(page)).toBeVisible();
  await expect(page.locator('#erroAulaTentar')).toBeFocused();

  rede.caiu = false;
  await page.keyboard.press('Enter');
  await expect(quadro(page)).toBeVisible();
  await expect(erro(page)).toBeHidden();
  await expect(page).toHaveTitle('Projetos | Aula de Programação');
  await expect(page.locator('#rastroProjetos')).toHaveClass(/ativo/);
});

test('sem internet ao abrir um projeto, o painel avisa, e tentar de novo abre o projeto', async ({ page }) => {
  await page.route('**/projetos/projects/pokedex/index.html', (r) => r.fulfill({ contentType: 'text/html', body: '<h1>Pokedex</h1>' }));
  const rede = await redeQueCai(page, '**/projetos/projects/pokedex/index.html');
  await page.goto('/#projetos');
  await page.frameLocator('#aulaFrame').getByRole('button', { name: 'Abrir Pokedex' }).click();
  await expect(page.locator('#erroAulaTitulo')).toHaveText('Não foi possível abrir o projeto');
  await expect(page).toHaveTitle('Pokedex não abriu | Aula de Programação');
  await expect(page.locator('#aulaFrame')).toBeHidden();

  rede.caiu = false;
  await page.locator('#erroAulaTentar').click();
  await expect(quadro(page)).toHaveText('Pokedex');
  await expect(erro(page)).toBeHidden();
  await expect(page.locator('#rastroAtual')).toHaveText('Pokedex');
});

for (const [como, sair] of [
  ['o botão', (page) => page.getByRole('button', { name: 'Voltar aos Projetos' }).click()],
  ['o Esc', (page) => page.keyboard.press('Escape')],
  ['o Voltar do navegador', (page) => page.goBack()],
]) {
  test(`no erro de um projeto, ${como} volta à lista de Projetos`, async ({ page }) => {
    await redeQueCai(page, '**/projetos/projects/pokedex/index.html');
    await page.goto('/#projetos');
    await page.frameLocator('#aulaFrame').getByRole('button', { name: 'Abrir Pokedex' }).click();
    await expect(page.getByRole('button', { name: 'Voltar aos Projetos' })).toBeVisible();
    // Falhar de novo não soma outra entrada no histórico
    const falhou = page.waitForEvent('requestfailed', (r) => /pokedex/.test(r.url()));
    await page.locator('#erroAulaTentar').click();
    await falhou;
    await expect(page.locator('#erroAulaTentar')).toBeFocused();
    await sair(page);
    await expect(erro(page)).toBeHidden();
    await expect(page.frameLocator('#aulaFrame').getByRole('button', { name: 'Abrir Pokedex' })).toBeVisible();
    await expect(page).toHaveTitle('Projetos | Aula de Programação');
    // Já na lista, o Esc volta ao Início
    await page.keyboard.press('Escape');
    await expect(page.locator('#welcomeView')).toBeVisible();
  });
}

test('dois projetos clicados em seguida: fica o segundo, mesmo que o primeiro responda depois', async ({ page }) => {
  let soltar;
  const espera = new Promise((ok) => { soltar = ok; });
  await page.route('**/projetos/projects/*/index.html', async (rota) => {
    const nome = /projects\/([^/]+)/.exec(rota.request().url())[1];
    if (nome === 'pokedex') await espera;
    await rota.fulfill({ contentType: 'text/html', body: `<h1>${nome}</h1>` });
  });
  await page.goto('/#projetos');
  const lista = page.frameLocator('#aulaFrame').locator('.project-card');
  await page.frameLocator('#aulaFrame').getByRole('button', { name: 'Abrir Pokedex' }).click();
  const outro = page.frameLocator('#aulaFrame').locator('.project-card:not([data-slug="pokedex"])').first();
  await expect(lista.first()).toBeVisible();
  await outro.click();
  await expect(quadro(page)).toBeVisible();
  const aberto = await quadro(page).innerText();
  expect(aberto).not.toBe('pokedex');
  soltar();
  await page.waitForTimeout(400);
  await expect(quadro(page)).toHaveText(aberto);
});

test('depois do erro dos Projetos, o Esc volta ao Início, e o erro de uma aula fala da aula', async ({ page }) => {
  await redeQueCai(page, '**/projetos/index.html');
  await redeQueCai(page, '**/modulo-*/**');
  await page.goto('/#projetos');
  await expect(erro(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#welcomeView')).toBeVisible();
  await page.getByRole('button', { name: /aulas publicadas/ }).first().click();
  await page.getByRole('link', { name: /^Aula 2: / }).first().click();
  await expect(page.locator('#erroAulaTitulo')).toHaveText('Não foi possível abrir a aula');
  await expect(page.locator('#erroAulaSelo')).toHaveText('Aula indisponível');
  await expect(page.locator('#erroAulaVoltar')).toHaveText('Voltar ao painel');
});

test('Esc com os Projetos ainda carregando volta ao Início, e a resposta atrasada não os abre', async ({ page }) => {
  let soltar;
  const espera = new Promise((ok) => { soltar = ok; });
  await page.route('**/projetos/index.html', async (rota) => { await espera; await rota.fallback(); });
  await page.goto('/');
  await page.locator('#menu-projetos button').click();
  await expect(page).toHaveURL(/#projetos$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#welcomeView')).toBeVisible();
  const resposta = page.waitForEvent('requestfinished', (r) => /projetos\/index\.html/.test(r.url())).catch(() => {});
  soltar();
  await Promise.race([resposta, page.waitForTimeout(1500)]);
  await page.waitForTimeout(200);
  await expect(page.locator('#welcomeView')).toBeVisible();
  await expect(page.locator('#aulaFrame')).toBeHidden();
});
