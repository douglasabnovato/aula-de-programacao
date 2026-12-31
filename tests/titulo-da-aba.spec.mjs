/* O título da aba diz qual tela está aberta (#70) */
import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

const INICIO = 'Aula de Programação | da ByteClass para o Aluno';
const AULA_2 = 'Aula 2: Card de Perfil, HTML Semântico e Box Model | Aula de Programação';
const AULA_5 = 'Aula 5: Assincronicidade e Promises | Aula de Programação';

const comAulas = (page) => page.route('**/modulo-*/**', (r) => r.fulfill({ contentType: 'text/html', body: '<title>da aula</title><h1>Aula</h1>' }));

test('por clique no menu: cada aula dá nome à aba, e o Esc devolve o título do Início', async ({ page }) => {
  await comAulas(page);
  await page.goto('/');
  await expect(page).toHaveTitle(INICIO);
  await page.getByRole('button', { name: /aulas publicadas/ }).first().click();
  await page.getByRole('link', { name: /^Aula 2: / }).first().click();
  await expect(page).toHaveTitle(AULA_2);
  await page.getByRole('link', { name: /^Aula 5: / }).first().click();
  await expect(page).toHaveTitle(AULA_5);
  await page.keyboard.press('Escape');
  await expect(page.locator('#welcomeView')).toBeVisible();
  await expect(page).toHaveTitle(INICIO);
});

test('por link direto, ao recarregar e no Voltar e Avançar', async ({ page }) => {
  await comAulas(page);
  await page.goto('/#aula-5');
  await expect(page).toHaveTitle(AULA_5);
  await page.reload();
  await expect(page).toHaveTitle(AULA_5);

  await page.goto('/');
  await page.getByRole('button', { name: /aulas publicadas/ }).first().click();
  await page.getByRole('link', { name: /^Aula 2: / }).first().click();
  await expect(page).toHaveTitle(AULA_2);
  await page.goBack();
  await expect(page).toHaveTitle(INICIO);
  await page.goForward();
  await expect(page).toHaveTitle(AULA_2);
});

test('o histórico guarda o nome de cada tela, sem trocar o da anterior', async ({ page }) => {
  await comAulas(page);
  await page.goto('/#aula-2');
  await expect(page).toHaveTitle(AULA_2);
  await page.getByRole('link', { name: /^Aula 5: / }).first().click();
  await expect(page).toHaveTitle(AULA_5);
  const cdp = await page.context().newCDPSession(page);
  const { entries } = await cdp.send('Page.getNavigationHistory');
  expect(entries.filter((e) => /#aula-/.test(e.url)).map((e) => e.title)).toEqual([AULA_2, AULA_5]);
});

test('os Projetos e o projeto aberto têm título próprio, também no Voltar e no Avançar', async ({ page, context }) => {
  await servirDoGit(context); // a CI não baixa projetos/
  await page.route('**/projetos/projects/pokedex/index.html', (r) => r.fulfill({ contentType: 'text/html', body: '<h1>Pokedex</h1>' }));
  await page.goto('/#projetos');
  await expect(page).toHaveTitle('Projetos | Aula de Programação');
  await expect(page.frameLocator('#aulaFrame').locator('h1')).toBeVisible();
  await page.evaluate(() => window.postMessage({ tipo: 'abrir-projeto', url: './projects/pokedex/index.html', titulo: 'Pokedex' }, location.origin));
  await expect(page).toHaveTitle('Pokedex | Projetos | Aula de Programação');
  await expect(page.frameLocator('#aulaFrame').locator('h1')).toHaveText('Pokedex');

  // Só a página do quadro muda: o rastro e a aba acompanham
  await page.evaluate(() => { history.back(); });
  await expect(page).toHaveTitle('Projetos | Aula de Programação');
  await expect(page.locator('#rastroAtual')).toHaveText('');
  await expect(page.locator('#rastroSep')).toBeHidden();
  await page.evaluate(() => { history.forward(); });
  await expect(page).toHaveTitle('Pokedex | Projetos | Aula de Programação');
  await expect(page.locator('#rastroAtual')).toHaveText('Pokedex');

  await page.keyboard.press('Escape');
  await expect(page).toHaveTitle(INICIO);
});

test('a tela de erro tem título próprio, e tentar de novo devolve o da aula', async ({ page }) => {
  let cair = true;
  await page.route('**/modulo-*/**', (r) => (cair ? r.abort() : r.fulfill({ contentType: 'text/html', body: '<h1>Aula</h1>' })));
  await page.goto('/#aula-5');
  await expect(page).toHaveTitle('Aula 5 não abriu | Aula de Programação');
  cair = false;
  await page.locator('#erroAulaTentar').click();
  await expect(page).toHaveTitle(AULA_5);

  await page.goto('/?outra#aula-999');
  await expect(page).toHaveTitle('Aula não encontrada | Aula de Programação');
  await page.locator('#erroAulaVoltar').click();
  await expect(page).toHaveTitle(INICIO);
});

test('a Aula Experimental, a playlist e o vídeo têm título próprio', async ({ page }) => {
  await page.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: '' }));
  await page.goto('/');
  await page.getByRole('button', { name: /Aula Experimental/ }).first().click();
  await page.getByRole('link', { name: 'Playlist 1 - Hack Dev' }).click();
  await expect(page).toHaveTitle('Aula Experimental | Aula de Programação');
  await page.getByRole('button', { name: /^Acessar Grid de Aulas/ }).click();
  await expect(page).toHaveTitle('Playlist 1 - Hack Dev | Aula de Programação');
  await page.getByRole('button', { name: /^Aula 3: / }).click();
  await expect(page).toHaveTitle('Aula 3: Primeiros passos no Git Bash | Playlist 1 - Hack Dev | Aula de Programação');
});
