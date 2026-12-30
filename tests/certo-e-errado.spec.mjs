import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { servirDoGit } from './do-git.mjs';

// O leitor de tela pode pular "✘" e "✗": sem nome, o exemplo errado soa como conselho.
test('todo "✘" e "✗" das páginas tem nome falado', () => {
  const paginas = execFileSync('git', ['ls-files', '-z', '*.html'], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean);
  const semNome = [];
  for (const pagina of paginas) {
    let html;
    try { html = readFileSync(pagina, 'utf8'); } catch { continue; } // pasta que não veio neste checkout
    // Fora dos exemplos de código que imprimem a marca no terminal
    const resto = html.replace(/<span[^>]* aria-hidden="true">[✘✗]<\/span><span class="so-leitor">[^<]+<\/span>/g, '').replace(/console\.log\([^\n]*/g, '');
    if (/[✘✗]/.test(resto)) semNome.push(pagina);
  }
  expect(semNome).toEqual([]);
});

test('na aula 52, o exemplo errado e o certo são lidos com o nome', async ({ page }) => {
  await page.goto('/modulo-6-soft-skills/aula-52-comunicacao-nao-violenta/atividades/atividade-1.html');
  await expect(page.locator('.so-leitor', { hasText: /^Errado:$/ })).toHaveCount(8);
  await expect(page.locator('.so-leitor', { hasText: /^Certo:$/ })).toHaveCount(8);
  // O que o leitor recebe: a palavra, sem a marca
  const lido = await page.locator('pre').first().ariaSnapshot();
  expect(lido).toContain('Errado:');
  expect(lido).not.toContain('✘');
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('na tabela do e-commerce de calçados, cada marca é lida como "Sim" ou "Não"', async ({ context, page }) => {
  await servirDoGit(context); // a CI não baixa projetos/
  await page.goto('/projetos/projects/calcados-ecommerce/index.html');
  const linha = page.locator('tr', { hasText: 'Malha termoregulada' });
  await expect(linha.locator('.so-leitor')).toHaveText(['Sim', 'Não', 'Não']);
  await expect(linha.getByRole('cell', { name: 'Não', exact: true })).toHaveCount(2);
});
