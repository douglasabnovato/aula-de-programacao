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
