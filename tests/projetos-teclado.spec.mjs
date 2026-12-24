import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

// Quatro projetos do catálogo que só funcionavam com o mouse: aqui, tudo é feito pelo teclado.
// A CI não baixa projetos/: lá estes testes são pulados.
const temProjetos = existsSync('projetos/projects.json');

test.beforeEach(async ({ context }) => {
  test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
});

const abrir = (page, projeto) => page.goto(`/projetos/projects/${projeto}/index.html`, { waitUntil: 'load' });

/* Aperta Tab até o foco chegar no elemento, e confere que o foco aparece na tela */
async function tabAte(page, alvo) {
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    if (await alvo.evaluate((el) => el === document.activeElement)) {
      const { outlineStyle, outlineWidth } = await alvo.evaluate((el) => {
        const { outlineStyle: estilo, outlineWidth: largura } = getComputedStyle(el);
        return { outlineStyle: estilo, outlineWidth: largura };
      });
      expect(outlineStyle).toBe('solid');
      expect(parseFloat(outlineWidth)).toBeGreaterThanOrEqual(3);
      return;
    }
  }
  throw new Error('o Tab não chegou no elemento');
}

for (const tecla of ['Enter', 'Space']) {
  test(`slide-show: as setas e as bolinhas trocam a foto com ${tecla}`, async ({ page }) => {
    await abrir(page, 'slide-show');
    const numero = page.locator('.numbertext').filter({ visible: true });
    await tabAte(page, page.getByRole('button', { name: 'Próxima foto' }));
    await page.keyboard.press(tecla);
    await expect(numero).toHaveText('2 / 3');
    await expect(page.getByRole('status')).toHaveText('Foto 2 de 3: Montanhas cobertas de neve sob céu azul');
    await tabAte(page, page.getByRole('button', { name: 'Foto 3', exact: true }));
    await page.keyboard.press(tecla);
    await expect(numero).toHaveText('3 / 3');
    await expect(page.locator('.dot[aria-current="true"]')).toHaveAccessibleName('Foto 3');
    await page.getByRole('button', { name: 'Foto anterior' }).focus();
    await page.keyboard.press(tecla);
    await expect(numero).toHaveText('2 / 3');
  });
}

test('jogo-da-memoria: vira as cartas, erra e acerta pelo teclado', async ({ page }) => {
  await abrir(page, 'jogo-da-memoria');
  const cartas = page.locator('.memory-card');
  const desenhos = await cartas.evaluateAll((els) => els.map((el) => el.dataset.framework));
  const par = desenhos.lastIndexOf(desenhos[0]);
  const outra = desenhos.findIndex((d) => d !== desenhos[0]);

  // O nome não entrega o desenho antes da hora
  await expect(cartas.nth(0)).toHaveAccessibleName('Carta 1, virada para baixo');
  await tabAte(page, cartas.nth(0));
  await page.keyboard.press('Enter');
  await expect(cartas.nth(0)).toHaveAccessibleName(new RegExp(`^Carta 1, ${desenhos[0]}$`, 'i'));
  await tabAte(page, cartas.nth(outra));
  await page.keyboard.press('Space');
  await expect(page.getByRole('status')).toHaveText(/não é par$/);
  await expect(cartas.nth(0)).toHaveAccessibleName('Carta 1, virada para baixo');

  await cartas.nth(0).focus();
  await page.keyboard.press('Enter');
  await tabAte(page, cartas.nth(par));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText(/par encontrado$/);
  await expect(cartas.nth(par)).toHaveAccessibleName(new RegExp(`^Carta ${par + 1}, ${desenhos[0]}, par encontrado$`, 'i'));
});

test('jogo-da-memoria: a ordem do teclado é a da tela, e os pares não ficam sempre lado a lado', async ({ page }) => {
  let juntos = 0;
  for (let vez = 0; vez < 5; vez++) {
    await abrir(page, 'jogo-da-memoria');
    const cartas = await page.locator('.memory-card').evaluateAll((els) => els.map((el) => {
      return { desenho: el.dataset.framework, x: el.offsetLeft, y: el.offsetTop };
    }));
    expect(cartas).toHaveLength(12);
    expect([...cartas].sort((a, b) => a.y - b.y || a.x - b.x)).toEqual(cartas);
    if (cartas.every((c, i) => i % 2 || c.desenho === cartas[i + 1].desenho)) juntos++;
  }
  expect(juntos).toBeLessThan(5);
});

test('jogo-da-memoria: o tabuleiro cabe na tela, e cada desenho ocupa a sua carta', async ({ page }) => {
  for (const width of [320, 375, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await abrir(page, 'jogo-da-memoria');
    const { fora, tortas } = await page.locator('.memory-card').evaluateAll((els) => ({
      fora: els.filter((el) => el.getBoundingClientRect().left < 0 || el.getBoundingClientRect().right > innerWidth).length,
      tortas: els.filter((el) => ['.front-face', '.back-face'].some((face) => {
        const f = el.querySelector(face).getBoundingClientRect();
        const c = el.getBoundingClientRect();
        return Math.abs(f.top - c.top) > 1 || Math.abs(f.left - c.left) > 1 || Math.abs(f.height - c.height) > 1;
      })).length,
    }));
    expect({ width, fora, tortas }).toEqual({ width, fora: 0, tortas: 0 });
  }
});

test('jogo-da-velha: o X e o O ficam no centro da casa', async ({ page }) => {
  await abrir(page, 'jogo-da-velha');
  for (const n of [0, 4]) await page.locator('.espaco').nth(n).click();
  const tortos = await page.locator('.espaco:has(span)').evaluateAll((casas) => casas.filter((casa) => {
    const c = casa.getBoundingClientRect();
    const i = casa.firstElementChild;
    const esquerda = casa.clientWidth - i.offsetWidth - 2 * i.offsetLeft;
    const altura = casa.clientHeight - i.offsetHeight - 2 * i.offsetTop;
    const tracos = i.className === 'icon-x' ? ['::before', '::after'].map((p) => parseFloat(getComputedStyle(i, p).left)) : [0];
    return !c.width || Math.abs(esquerda) > 2 || Math.abs(altura) > 2 || tracos.some((left) => left !== 0);
  }).length);
  expect(tortos).toBe(0);
});

test('jogo-da-velha: uma partida inteira pelo teclado, até jogar de novo', async ({ page }) => {
  await abrir(page, 'jogo-da-velha');
  const casa = (n) => page.locator('.espaco').nth(n - 1);
  await expect(casa(1)).toHaveAccessibleName('Casa 1, vazia');
  await tabAte(page, casa(1));
  await page.keyboard.press('Enter');
  await expect(casa(1)).toHaveAccessibleName('Casa 1, X');
  await expect(page.getByRole('status')).toHaveText('Vez do O');
  for (const n of [4, 2, 5, 3]) {
    await casa(n).focus();
    await page.keyboard.press('Space');
  }
  const aviso = page.getByRole('dialog', { name: 'VITÓRIA CONFIRMADA' });
  await expect(aviso).toBeVisible();
  // O foco entra no aviso e não alcança o tabuleiro atrás dele
  await expect(page.locator('#jogarDeNovo')).toBeFocused();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest('[role="dialog"]')))).toBe(true);
  }
  await page.locator('#jogarDeNovo').focus();
  await page.keyboard.press('Enter');
  await expect(aviso).toBeHidden();
  await expect(casa(1)).toBeFocused();
  await expect(casa(1)).toHaveAccessibleName('Casa 1, vazia');
});

test('jogo-da-velha: Esc fecha o aviso e o foco volta para o reinício', async ({ page }) => {
  await abrir(page, 'jogo-da-velha');
  for (const n of [0, 3, 1, 4, 2]) await page.locator('.espaco').nth(n).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('#reiniciar')).toBeFocused();
  // O jogo acabou: as casas e o aviso dizem isso, até reiniciar
  await expect(page.getByRole('status')).toHaveText('Fim de jogo: use Reiniciar Core');
  await expect(page.locator('.espaco[aria-disabled="true"]')).toHaveCount(9);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Vez do X');
  await expect(page.locator('.espaco[aria-disabled]')).toHaveCount(0);
});

test('jogo-da-velha: o X e o O de quem joga são quadrados', async ({ page }) => {
  await abrir(page, 'jogo-da-velha');
  for (const id of ['#turn-icon-x', '#turn-icon-o']) {
    const { width, height } = await page.locator(id).evaluate((el) => {
      el.style.display = 'block';
      return { width: el.offsetWidth, height: el.offsetHeight };
    });
    expect({ width, height }, id).toEqual({ width: 25, height: 25 });
  }
});

test('uma-lampada: passar o mouse não faz o leitor de tela falar', async ({ page }) => {
  await abrir(page, 'uma-lampada');
  await page.locator('#luz').hover();
  await expect(page.locator('#statusLabel')).toHaveText('Lâmpada Acesa');
  await expect(page.getByRole('status')).toHaveText('');
});

test('uma-lampada: Tab acende, sair apaga e Enter quebra', async ({ page }) => {
  await abrir(page, 'uma-lampada');
  const lampada = page.locator('#btnLuz');
  await expect(lampada).toHaveAccessibleName('Lâmpada apagada');
  await tabAte(page, lampada);
  await expect(lampada).toHaveAccessibleName('Lâmpada acesa');
  await page.keyboard.press('Tab');
  await expect(lampada).toHaveAccessibleName('Lâmpada apagada');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(lampada).toHaveAccessibleName('Lâmpada quebrada');
  await expect(page.getByRole('status')).toHaveText('Lâmpada Quebrada!');
  await tabAte(page, page.locator('#btnReset'));
  await page.keyboard.press('Enter');
  await expect(lampada).toHaveAccessibleName('Lâmpada apagada');
});

for (const projeto of ['slide-show', 'jogo-da-memoria', 'jogo-da-velha', 'uma-lampada']) {
  test(`${projeto}: sem violações WCAG A e AA, com alvos de toque de 24 px`, async ({ page }) => {
    await abrir(page, projeto);
    // No meio da animação de entrada, a legenda ainda está apagada
    await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  });
}
