import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// As aulas abrem dentro de um quadro, só depois do clique no menu: o axe da página inicial não as vê.
const PASTA = 'projetos/projects/aulas-fundamentais/aulas';
const aulas = readdirSync(PASTA).sort((a, b) => a.length - b.length || a.localeCompare(b));

async function fracos(page) {
  // Só as transições que acabam: as que se repetem ficam
  await page.evaluate(() => document.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish(); }));
  const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${n.target}: ${n.any[0]?.data?.contrastRatio}`));
}

for (const aula of aulas) {
  test(`${aula}: contraste ao abrir e depois de cada botão`, async ({ page }) => {
    page.on('dialog', (d) => d.dismiss());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/${PASTA}/${aula}/index.html`);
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
