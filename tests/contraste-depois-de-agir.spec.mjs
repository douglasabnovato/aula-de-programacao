import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

// O axe da página parada não vê o que só aparece depois de um clique ou com o ponteiro em cima.
// Cada linha leva o projeto a um desses estados; "alvo" é o que tem de estar na tela na hora de medir.
// A CI não baixa projetos/: as páginas vêm do próprio Git.
const CASOS = [
  ['alurinha', 'menu com ponteiro', (p) => p.locator('.cabecalhoPrincipal-nav-link').nth(1).hover()],
  ['controle-despesas', 'botão com ponteiro', (p) => p.locator('form button').first().hover()],
  ['dio-spread', 'ficha aberta', (p) => p.getByRole('button', { name: /Nubank/ }).click(), '.data-card button'],
  ['dio-spread-estacionamento', 'botão com ponteiro', (p) => p.locator('#cadastrar').hover()],
  ['formacao-fullstack', 'botão com ponteiro', (p) => p.locator('.btn-primary').first().hover()],
  ['uma-lampada', 'botão com ponteiro', (p) => p.locator('#btnReset').hover()],
  ['internet-periodic-table', 'janela aberta', (p) => p.getByText('Linkedin').first().click(), '#modal-title'],
  ['tutorial', 'menu com ponteiro', (p) => p.locator('header nav a').last().hover()],
  ['tutorial', 'botão com ponteiro', (p) => p.locator('form [type="submit"]').first().hover()],
];

for (const [slug, estado, agir, alvo] of CASOS) {
  test(`${slug}: contraste com ${estado}`, async ({ context, page }) => {
    await servirDoGit(context);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/projetos/projects/${slug}/index.html`);
    await agir(page);
    if (alvo) await expect(page.locator(alvo).first()).toBeVisible();
    // Só as transições que acabam: as que se repetem ficam
    await page.waitForTimeout(100);
    await page.evaluate(() => document.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish(); }));
    const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(violations.flatMap((v) => v.nodes.map((n) => `${n.target}: ${n.any[0]?.data?.contrastRatio}`))).toEqual([]);
  });
}
