import { execFileSync } from 'node:child_process';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

// As aulas abrem dentro de um quadro, só depois do clique no menu: o axe da página inicial não as vê.
// A CI não baixa projetos/: a lista e as páginas vêm do próprio Git.
const PASTA = 'projetos/projects/aulas-fundamentais/aulas';
const aulas = execFileSync('git', ['ls-tree', '-z', '--name-only', `HEAD:${PASTA}`], { encoding: 'utf8' }).split('\0').filter(Boolean)
  .sort((a, b) => a.length - b.length || a.localeCompare(b));

async function fracos(page) {
  // Só as transições que acabam: as que se repetem ficam
  await page.evaluate(() => document.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish(); }));
  const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${n.target}: ${n.any[0]?.data?.contrastRatio}`));
}

for (const aula of aulas) {
  test(`${aula}: contraste ao abrir e depois de cada botão`, async ({ context, page }) => {
    await servirDoGit(context);
    page.on('dialog', (d) => d.dismiss());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect((await page.goto(`/${PASTA}/${aula}/index.html`)).ok()).toBe(true);
    // A aula 38 troca de cor a cada 30 ms: sem transição, só valem as cores finais, nunca o meio do caminho
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
    const achados = await fracos(page);
    const botoes = page.locator('button:visible');
    for (let i = 0; i < Math.min(await botoes.count(), 10); i++) {
      await botoes.nth(i).click({ timeout: 1000 }).catch(() => {}); // coberto ou desligado: segue para o próximo
      await page.waitForTimeout(100);
      achados.push(...(await fracos(page)));
    }
    expect([...new Set(achados)]).toEqual([]);
  });
}
