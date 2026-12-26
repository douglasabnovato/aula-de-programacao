import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

// Projetos do catálogo que só funcionavam com o mouse: aqui, tudo é feito pelo teclado.
// A CI não baixa projetos/: lá estes testes são pulados.
const temProjetos = existsSync('projetos/projects.json');

test.beforeEach(async ({ context }) => {
  test.skip(!temProjetos, 'a pasta projetos/ não veio neste checkout');
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
});

const abrir = (page, projeto) => page.goto(`/projetos/projects/${projeto}/index.html`, { waitUntil: 'load' });

/* Aperta Tab até o foco chegar no elemento, e confere que o foco aparece na tela */
async function tabAte(page, alvo) {
  for (let i = 0; i < 60; i++) {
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

test('mini-kanban: cria, move sem arrastar e arquiva uma tarefa pelo teclado', async ({ page }) => {
  await abrir(page, 'mini-kanban');
  const aviso = page.getByRole('status');
  const lista = (nome) => page.getByRole('list', { name: nome });
  const criar = page.getByRole('button', { name: 'Adicionar tarefa' }).first();
  await tabAte(page, criar);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox', { name: 'Nova tarefa em À Fazer' })).toBeFocused();
  await page.keyboard.type('Estudar <b>DOM</b>');
  await page.keyboard.press('Enter');
  await expect(criar).toBeFocused();
  await expect(page.getByRole('textbox')).toHaveCount(0);
  // O que foi digitado aparece como texto, e não vira HTML
  await expect(lista('À Fazer').getByText('Estudar <b>DOM</b>')).toBeVisible();
  await expect(page.locator('#count-todo')).toHaveText('1');

  await page.keyboard.press('Shift+Tab'); // arquivar
  await page.keyboard.press('Shift+Tab'); // mover para a direita
  await expect(page.getByRole('button', { name: 'Mover Estudar <b>DOM</b> para Fazendo' })).toBeFocused();
  await expect(page.locator('.move-btn:visible')).toHaveCount(1); // na 1ª coluna, só há para onde ir à direita
  await page.keyboard.press('Space');
  await expect(aviso).toHaveText('Estudar <b>DOM</b>: agora em Fazendo');
  await expect(lista('Fazendo').getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Mover Estudar <b>DOM</b> para Feito' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(lista('Feito').getByRole('listitem')).toHaveCount(1);
  // No fim do quadro, o foco fica no único botão que ainda move
  await expect(page.getByRole('button', { name: 'Mover Estudar <b>DOM</b> para Fazendo' })).toBeFocused();
  await expect(page.locator('#count-todo')).toHaveText('0');
  await expect(page.locator('#count-done')).toHaveText('1');

  page.once('dialog', (d) => d.accept());
  await tabAte(page, page.getByRole('button', { name: 'Arquivar Estudar <b>DOM</b>' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await expect(aviso).toHaveText('Estudar <b>DOM</b>: arquivada');
  await expect(page.getByRole('button', { name: 'Adicionar tarefa' }).last()).toBeFocused();
});

test('mini-kanban: Esc desiste da tarefa, e arrastar com o mouse continua valendo', async ({ page }) => {
  await abrir(page, 'mini-kanban');
  const criar = page.getByRole('button', { name: 'Adicionar tarefa' }).first();
  await criar.click();
  await page.keyboard.type('Não quero');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await expect(criar).toBeFocused();
  await expect(page.getByRole('listitem')).toHaveCount(0);

  await criar.click();
  await page.keyboard.type('Ler');
  await page.keyboard.press('Enter');
  await page.locator('.task-card p').dragTo(page.locator('#done'));
  await expect(page.locator('#done .task-card')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Mover Ler para Fazendo' })).toBeVisible();
  await expect(page.locator('.move-btn:visible')).toHaveCount(1);
});

test('countdown: abre o cadastro, envia com Enter, remove e fecha pelo teclado', async ({ page }) => {
  await abrir(page, 'countdown');
  const abrirCadastro = page.getByRole('link', { name: 'Inscreva-se' });
  await tabAte(page, abrirCadastro);
  // Fechado, o cadastro não recebe o Tab: o próximo foco sai da página
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => Boolean(document.activeElement.closest('.modal')))).toBe(false);
  await abrirCadastro.focus();
  await page.keyboard.press('Enter');
  const cadastro = page.getByRole('dialog', { name: 'Venha comigo' });
  await expect(cadastro).toBeVisible();
  await expect(page.locator('#name')).toBeFocused();
  // O Tab dá a volta dentro do cadastro
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('.modal')))).toBe(true);
  }
  await page.locator('#name').focus();
  await page.keyboard.type('Ana');
  await page.keyboard.press('Tab');
  await page.keyboard.type('ana@exemplo.com');
  await tabAte(page, page.getByRole('button', { name: 'Enviar' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Cadastrado com sucesso!');
  await page.keyboard.press('Escape');
  await expect(cadastro).toBeHidden();
  await expect(abrirCadastro).toBeFocused();
  await tabAte(page, page.getByRole('button', { name: 'Remover Ana' }));
  await page.keyboard.press('Enter');
  await expect(page.getByText('Ana: ana@exemplo.com')).toBeHidden();
  await expect(abrirCadastro).toBeFocused(); // sem mais ninguém na lista
});

test('countdown: ao remover, o foco vai para o inscrito vizinho', async ({ page }) => {
  await abrir(page, 'countdown');
  await page.getByRole('link', { name: 'Inscreva-se' }).click();
  for (const nome of ['Ana', 'Bia', 'Caio']) {
    await page.locator('#name').fill(nome);
    await page.locator('#email').fill(`${nome.toLowerCase()}@exemplo.com`);
    await page.keyboard.press('Enter');
  }
  // Sem @, o navegador recusa
  await page.locator('#name').fill('Davi');
  await page.locator('#email').fill('davi');
  await page.keyboard.press('Enter');
  await expect(page.locator('#myUL li')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await tabAte(page, page.getByRole('button', { name: 'Remover Bia' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Remover Caio' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Remover Ana' })).toBeFocused();
});

test('countdown: ao abrir o cadastro, tudo nele já pode receber o foco', async ({ page }) => {
  await abrir(page, 'countdown');
  const escondidos = await page.evaluate(() => new Promise((ok) => {
    window.addEventListener('hashchange', () => ok([...document.querySelectorAll('.modal a, .modal input, .modal button')]
      .filter((el) => getComputedStyle(el).visibility !== 'visible').map((el) => el.className || el.id)));
    document.getElementById('inscrever').click();
  }));
  expect(escondidos).toEqual([]);
});

test('countdown: aberta já no cadastro, a página começa no nome', async ({ page }) => {
  await page.goto('/projetos/projects/countdown/index.html#abrirModal', { waitUntil: 'load' });
  await expect(page.locator('#name')).toBeFocused();
});

test('countdown: o cadastro cabe na tela do celular', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/projetos/projects/countdown/index.html#abrirModal', { waitUntil: 'load' });
  const fora = await page.locator('.container-modal, .container-modal *').evaluateAll((els) => els
    .filter((el) => el.getBoundingClientRect().right > 375 || el.getBoundingClientRect().left < 0)
    .map((el) => el.tagName));
  expect(fora).toEqual([]);
});

test('onepiece: os pontos trocam o vídeo, e o Tab só entra no vídeo da tela', async ({ page }) => {
  await abrir(page, 'onepiece');
  const luffy = page.getByRole('button', { name: 'Ver Monkey D. Luffy' });
  await tabAte(page, luffy);
  await page.keyboard.press('Enter');
  await expect(page.locator('#char-name')).toHaveText('Monkey D. Luffy');
  await expect(page.locator('.dot[aria-current="true"]')).toHaveAccessibleName('Ver Monkey D. Luffy');
  expect(await page.locator('#carrossel video').evaluateAll((v) => v.map((el) => el.inert))).toEqual([true, false, true, true]);
});

test('ligadajustica: os traços trocam a foto de fundo', async ({ page }) => {
  await abrir(page, 'ligadajustica');
  const segunda = page.getByRole('button', { name: /^Foto 2 de / });
  await tabAte(page, segunda);
  await page.keyboard.press('Space');
  await expect(segunda).toHaveAttribute('aria-current', 'true');
  expect(await page.locator('.carousel-bg img').evaluateAll((fotos) => fotos.findIndex((f) => f.classList.contains('active')))).toBe(1);
});

for (const [projeto, espera] of [['onepiece', 8000], ['ligadajustica', 5000]]) {
  test(`${projeto}: a troca automática espera enquanto o foco está no carrossel`, async ({ page }) => {
    await page.clock.install();
    await abrir(page, projeto);
    const atual = page.locator('.dot[aria-current="true"]');
    const nome = await atual.getAttribute('aria-label');
    await tabAte(page, page.locator('.dot').first());
    await page.clock.runFor(espera * 2 + 100);
    await expect(atual).toHaveAttribute('aria-label', nome);
    // Sem o foco, a troca volta
    await page.evaluate(() => document.activeElement.blur());
    await page.clock.runFor(espera + 100);
    await expect(atual).not.toHaveAttribute('aria-label', nome);
  });
}

test('calcados-ecommerce: a galeria muda de ângulo pelo teclado e arrastando', async ({ page }) => {
  await abrir(page, 'calcados-ecommerce');
  const topo = page.getByRole('button', { name: 'Topo' });
  await tabAte(page, topo);
  await page.keyboard.press('Enter');
  await expect(topo).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Lateral' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#angle-badge')).toHaveText('50°');
  expect(await page.locator('#gallery-frame').evaluate((el) => el.style.transform)).toContain('rotateX(50deg)');
  await expect(page.locator('#drag-hint')).toHaveCSS('opacity', '0');

  await page.locator('#gallery-stage').scrollIntoViewIfNeeded();
  const palco = await page.locator('#gallery-stage').boundingBox();
  await page.mouse.move(palco.x + 300, palco.y + 80);
  await page.mouse.down();
  await page.mouse.move(palco.x + 200, palco.y + 80);
  await page.mouse.up();
  // Topo é o último: arrastar volta ao primeiro
  await expect(page.getByRole('button', { name: 'Lateral' })).toHaveAttribute('aria-pressed', 'true');
});

test('calcados-ecommerce: a pergunta abre e fecha, e a resposta fechada não é lida', async ({ page }) => {
  await abrir(page, 'calcados-ecommerce');
  const pergunta = page.getByRole('button', { name: /^O tênis serve para corrida/ });
  const resposta = page.getByText('Sim. O VLTX-01 foi projetado');
  await expect(resposta).toBeHidden();
  await tabAte(page, pergunta);
  await page.keyboard.press('Space');
  await expect(pergunta).toHaveAttribute('aria-expanded', 'true');
  await expect(resposta).toBeVisible();
  await page.keyboard.press('Space');
  await expect(resposta).toBeHidden();
});

for (const width of [320, 375]) {
  test(`calcados-ecommerce: nada sai da tela a ${width} px, e o tênis do topo aparece`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await abrir(page, 'calcados-ecommerce');
    // O body esconde a sobra, então medir a rolagem não basta: mede cada elemento
    const fora = await page.locator('body *').evaluateAll((els) => els
      .filter((el) => !el.closest('.marquee-wrap, [aria-hidden="true"], #cursor') && (el.tagName === 'svg' || !el.closest('svg')))
      .filter((el) => el.checkVisibility({ visibilityProperty: true }))
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1); })
      .map((el) => `${el.tagName}.${el.getAttribute('class')}`));
    expect([...new Set(fora)]).toEqual([]);
    expect((await page.locator('.shoe-svg').boundingBox()).width).toBeGreaterThan(width * 0.7);
  });
}

test('calcados-ecommerce: no celular, o menu não cobre o texto ao rolar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await abrir(page, 'calcados-ecommerce');
  await expect(page.getByRole('link', { name: 'Tecnologia' })).toBeInViewport();
  await page.locator('#faq').scrollIntoViewIfNeeded();
  await expect(page.getByRole('link', { name: 'Tecnologia' })).not.toBeInViewport();
});

test('calcados-ecommerce: a lista de e-mail recusa vazio e confirma com Enter', async ({ page }) => {
  await abrir(page, 'calcados-ecommerce');
  const campo = page.getByRole('textbox', { name: 'Seu e-mail' });
  await tabAte(page, campo);
  await page.keyboard.press('Enter');
  await expect(page.locator('#nl-ok')).toBeHidden();
  await page.keyboard.type('ana@exemplo.com');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText('Você está na lista');
  await expect(page.locator('#nl-ok')).toBeVisible();
  // A segunda inscrição também avisa: a mensagem some e volta
  await page.evaluate(() => {
    const ok = document.getElementById('nl-ok');
    window.passos = [];
    new MutationObserver(() => window.passos.push(ok.classList.contains('show'))).observe(ok, { attributeFilter: ['class'] });
  });
  await page.keyboard.type('bia@exemplo.com');
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.passos)).toEqual([false, true]);
  expect(page.url()).not.toContain('?');
});

test('calcados-ecommerce: no celular, os ângulos e a lista de e-mail cabem na tela', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await abrir(page, 'calcados-ecommerce');
  const fora = await page.locator('.gallery-thumb, .newsletter-input, .newsletter-submit').evaluateAll((els) => els
    .filter((el) => el.getBoundingClientRect().right > 375 || el.getBoundingClientRect().left < 0)
    .map((el) => el.textContent.trim() || el.id));
  expect(fora).toEqual([]);
});

test('sidebar-green: o menu abre e fecha, e a busca abre o menu', async ({ page }) => {
  await abrir(page, 'sidebar-green');
  const menu = page.getByRole('button', { name: 'Menu' });
  await tabAte(page, menu);
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.sidebar')).toHaveCSS('width', '250px');
  await page.keyboard.press('Space');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  // Fechado, o campo fica atrás da lupa: com o foco, o menu abre
  await tabAte(page, page.getByRole('textbox', { name: 'Search' }));
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
});

test('dio-spread: o menu troca o conteúdo e marca o item atual', async ({ page }) => {
  await abrir(page, 'dio-spread');
  const usp = page.getByRole('button', { name: 'USP - ICMC' });
  await tabAte(page, usp);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('USP');
  // Só o título é anunciado, e não o texto inteiro
  await expect(page.getByRole('status')).toHaveText(await page.getByRole('heading', { level: 1 }).innerText());
  await expect(page.locator('[aria-live]')).toHaveCount(0);
  await expect(usp).toHaveAttribute('aria-current', 'true');
  await expect(usp).toBeFocused();
});

test('computer-science-in-world: toca, reordena e remove sem perder o foco', async ({ page }) => {
  await abrir(page, 'computer-science-in-world');
  const titulos = () => page.locator('.card-play').allInnerTexts();
  const [primeiro, segundo, terceiro] = await titulos();
  const tocar = page.getByRole('button', { name: segundo, exact: true });
  await tabAte(page, tocar);
  await page.keyboard.press('Enter');
  await expect(page.locator('#active-title')).toHaveText(segundo);
  await expect(tocar).toBeFocused();
  await expect(tocar).toHaveAttribute('aria-current', 'true');

  const subir = page.getByRole('button', { name: `Mover para Cima: ${segundo}` });
  await tabAte(page, subir);
  await expect(page.locator('.card-actions').nth(1)).toHaveCSS('opacity', '1');
  await page.keyboard.press('Space');
  expect((await titulos()).slice(0, 2)).toEqual([segundo, primeiro]);
  await expect(subir).toBeFocused();
  await expect(page.getByRole('status')).toHaveText(`${segundo}: posição 1 de 5`);

  await tabAte(page, page.getByRole('button', { name: `Remover: ${primeiro}` }));
  await page.keyboard.press('Enter');
  expect((await titulos()).slice(0, 2)).toEqual([segundo, terceiro]);
  await expect(page.getByRole('button', { name: terceiro, exact: true })).toBeFocused();
});

test('internet-periodic-table: tema, filtro e janela do elemento pelo teclado', async ({ page }) => {
  await abrir(page, 'internet-periodic-table');
  const tema = page.getByRole('button', { name: 'Dark theme' });
  await tabAte(page, tema);
  await page.keyboard.press('Enter');
  await expect(tema).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  const elemento = page.locator('.table-item').first();
  await tabAte(page, elemento);
  await page.keyboard.press('Enter');
  const janela = page.getByRole('dialog');
  await expect(janela).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(janela).toBeHidden();
  await expect(elemento).toBeFocused();
  await page.keyboard.press('Space');
  await expect(janela).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(janela).toBeHidden();
  await expect(elemento).toBeFocused();

  const filtro = page.getByRole('checkbox').first();
  for (let i = 0; i < 60 && !(await filtro.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(filtro).toBeFocused();
  await expect(page.locator('.legend-item').first()).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(filtro).toBeChecked();
  expect(await page.locator('.table-item-inner.highlight').count()).toBeGreaterThan(0);
});

test('catálogo: todo botão com onclick chama uma função que existe', async ({ page }) => {
  test.setTimeout(120_000);
  // Vê só a primeira chamada de cada onclick, e só o que existe ao carregar a página
  const faltam = [];
  for (const { slug, path } of JSON.parse(readFileSync('projetos/projects.json', 'utf8'))) {
    await page.goto(`/projetos/${path.replace('./', '')}`, { waitUntil: 'load' });
    faltam.push(...await page.evaluate((nome) => [...document.querySelectorAll('[onclick]')]
      .map((el) => /^\s*(\w+)\(/.exec(el.getAttribute('onclick'))?.[1])
      .filter((f) => f && f !== 'if' && new Function(`return typeof ${f}`)() !== 'function') // vê também as declaradas com const
      .map((f) => `${nome}: ${f}`), slug));
  }
  expect([...new Set(faltam)]).toEqual([]);
});

for (const projeto of ['sidebar-green', 'dio-spread', 'computer-science-in-world', 'internet-periodic-table', 'calcados-ecommerce', 'slide-show', 'jogo-da-memoria', 'jogo-da-velha', 'uma-lampada', 'mini-kanban', 'countdown', 'onepiece', 'ligadajustica']) {
  test(`${projeto}: sem violações WCAG A e AA, com alvos de toque de 24 px`, async ({ page }) => {
    await abrir(page, projeto);
    // No meio da animação de entrada, a legenda ainda está apagada
    await page.evaluate(() => document.getAnimations().forEach((a) => {
      if (a.effect.getComputedTiming().endTime !== Infinity) a.finish();
    }));
    const { violations } = await new AxeBuilder({ page })
      .exclude('.hero-bg-text') // "VLTX" ao fundo do calcados: enfeite, com aria-hidden
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  });
}
