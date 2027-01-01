/* Voltar de um projeto para a lista: uma entrada só no histórico e a busca como estava */
import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

const quadro = (page) => page.frameLocator('#aulaFrame');
const pokedex = (page) => quadro(page).getByRole('button', { name: 'Abrir Pokedex' });
const contador = (page) => quadro(page).locator('#contador');

// A CI não baixa projetos/: a página vem do próprio Git
test.beforeEach(async ({ context }) => {
  await servirDoGit(context);
  await context.route('**/projetos/projects/pokedex/index.html', (r) => r.fulfill({ contentType: 'text/html', body: '<h1>Pokedex</h1>' }));
});

// O Voltar entre duas páginas do quadro não recarrega o painel: page.goBack() ficaria esperando
const andar = (page, passos) => page.evaluate((n) => { history.go(n); }, passos);

test('projeto que falha e depois abre: o Voltar passa uma vez pela lista e chega ao Início', async ({ page }) => {
  let caiu = true;
  await page.route('**/projetos/projects/pokedex/index.html', (r) => (caiu ? r.abort('internetdisconnected') : r.fallback()));
  await page.goto('/');
  await page.locator('#menu-projetos button').click();
  await pokedex(page).click();
  await expect(page.locator('#erroAulaTentar')).toBeFocused();
  const entradas = await page.evaluate(() => history.length);
  caiu = false;
  await page.locator('#erroAulaTentar').click();
  await expect(quadro(page).locator('h1')).toHaveText('Pokedex');
  expect(await page.evaluate(() => history.length)).toBe(entradas);

  await andar(page, -1);
  await expect(pokedex(page)).toBeVisible();
  await expect(page).toHaveTitle('Projetos | Aula de Programação');

  // O Avançar reabre o projeto, com o nome no rastro
  await andar(page, 1);
  await expect(quadro(page).locator('h1')).toHaveText('Pokedex');
  await expect(page.locator('#rastroAtual')).toHaveText('Pokedex');

  await andar(page, -1);
  await expect(pokedex(page)).toBeVisible();
  await andar(page, -1);
  await expect(page.locator('#welcomeView')).toBeVisible();
});

for (const [como, abre, voltar] of [
  ['pelo Voltar do navegador', true, (page) => andar(page, -1)],
  ['pelo rastro', true, (page) => page.locator('#rastroProjetos').getByRole('button').click()],
  ['pelo menu', true, (page) => page.locator('#menu-projetos button').click()],
  ['depois do erro', false, (page) => page.getByRole('button', { name: 'Voltar aos Projetos' }).click()],
]) {
  test(`a busca e a tecnologia continuam ao voltar de um projeto ${como}`, async ({ page }) => {
    if (!abre) await page.route('**/projetos/projects/pokedex/index.html', (r) => r.abort('internetdisconnected'));
    await page.goto('/');
    await page.locator('#menu-projetos button').click();
    const tecnologia = quadro(page).getByRole('button', { name: /^APIs & Dados/ });
    await tecnologia.click();
    await quadro(page).locator('#campoBusca').fill('pokedex');
    await expect(contador(page)).toHaveText(/ de \d+ projetos$/);
    const antes = await contador(page).innerText();
    await pokedex(page).click();
    if (abre) await expect(quadro(page).locator('h1')).toHaveText('Pokedex');
    await voltar(page);
    await expect(contador(page)).toHaveText(antes);
    await expect(quadro(page).locator('#campoBusca')).toHaveValue('pokedex');
    await expect(tecnologia).toHaveAttribute('aria-pressed', 'true');

    // "Todos" e a busca vazia também ficam guardados: a lista volta inteira
    await quadro(page).getByRole('button', { name: /^Todos/ }).click();
    await quadro(page).locator('#campoBusca').fill('');
    await page.locator('#menu-projetos button').click();
    await expect(tecnologia).toHaveAttribute('aria-pressed', 'false');
    await expect(contador(page)).toHaveText(/^Conheça nossos/);
  });
}

test('sair do erro pelo Voltar não recarrega a lista que já estava aberta', async ({ page }) => {
  await page.route('**/projetos/projects/pokedex/index.html', (r) => r.abort('internetdisconnected'));
  await page.goto('/#projetos');
  await pokedex(page).evaluate(() => { window.mesmaPagina = true; });
  await pokedex(page).click();
  await page.getByRole('button', { name: 'Voltar aos Projetos' }).click();
  await expect(pokedex(page)).toBeVisible();
  await page.waitForTimeout(500);
  expect(await contador(page).evaluate(() => window.mesmaPagina)).toBe(true);
});

test('o que a pessoa digita antes de a lista chegar já filtra', async ({ page }) => {
  let soltar;
  const espera = new Promise((ok) => { soltar = ok; });
  await page.route('**/projetos/projects.json', async (r) => { await espera; await r.fallback(); });
  const pediu = page.waitForRequest('**/projetos/projects.json');
  await page.goto('/#projetos');
  await pediu;
  await quadro(page).locator('#campoBusca').fill('pokedex');
  await expect(contador(page)).toHaveText('Carregando projetos…');
  soltar();
  await expect(contador(page)).toHaveText(/^\d+ de \d+ projetos$/);
  await expect(quadro(page).locator('#campoBusca')).toHaveValue('pokedex');
});
