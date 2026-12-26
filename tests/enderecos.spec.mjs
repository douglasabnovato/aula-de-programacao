import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';

// Endereços que davam 404 no site publicado. A CI não baixa os projetos: a lista e os textos vêm do próprio Git.
// Os nomes são comparados letra por letra, como no site publicado.
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1e8 });
const arquivos = new Set(git('ls-tree', '-r', '-z', '--name-only', 'HEAD').split('\0'));
const ler = (arquivo) => git('show', `HEAD:${arquivo}`);
const SITE = 'https://douglasabnovato.github.io/aula-de-programacao/';
const P = 'projetos/projects';

// Caminho no repositório, ou null se o endereço é de outro site
const local = (endereco, base) => {
  if (endereco.startsWith(SITE)) return endereco.slice(SITE.length);
  if (/^([a-z]+:|\/\/|#)/i.test(endereco)) return null;
  return posix.normalize(endereco.startsWith('/') ? `..${endereco}` : posix.join(posix.dirname(base), endereco.split(/[?#]/)[0]));
};
const existe = (p) => arquivos.has(p) || arquivos.has(posix.join(p, 'index.html'));
const faltando = (enderecos, base) => enderecos.filter((e) => { const p = local(e, base); return p !== null && !existe(p); });

test('o site publica as pastas que começam com _', () => {
  // Sem .nojekyll o GitHub Pages esconde _css, _javascript e _imagens, e o Classic Sites abre sem estilo
  expect([...arquivos].some((a) => a.startsWith(`${P}/classic-sites/_css/`))).toBe(true);
  expect(arquivos.has('.nojekyll')).toBe(true);
});

test('todo manifesto aponta para ícones que existem', () => {
  const ruins = [];
  for (const m of [...arquivos].filter((a) => /(site\.webmanifest|manifest\.json)$/.test(a))) {
    ruins.push(...faltando((JSON.parse(ler(m)).icons ?? []).map((i) => i.src), m).map((e) => `${m}: ${e}`));
  }
  expect(ruins).toEqual([]);
});

for (const projeto of ['uma-lampada/index', 'dio-spread-contador/index', 'instagram-home-desktop/index', 'tutorial/page-item', 'onepiece/index']) {
  test(`${projeto}.html: imagens, ícones e links internos existem`, () => {
    const pagina = `${P}/${projeto}.html`;
    const html = ler(pagina).replace(/<!--[\s\S]*?-->/g, '');
    const enderecos = [...html.matchAll(/\s(?:src|href)=["']([^"'{}$]+)["']/g)].map((m) => m[1]);
    const outros = [...html.matchAll(/https:\/\/douglasabnovato\.github\.io\/[^"']*/g)].map((m) => m[0]).filter((e) => !e.startsWith(SITE));
    expect([...faltando(enderecos, pagina), ...outros]).toEqual([]);
  });
}

test('todo link das hard skills é um endereço completo', () => {
  const links = [...ler(`${P}/developer/scripts/hard-skill.js`).matchAll(/site_url:\s*"([^"]*)"/g)].map((m) => m[1]);
  expect(links.length).toBeGreaterThan(10);
  expect(links.filter((l) => !/^https?:\/\//.test(l))).toEqual([]);
});

test('a capa do Devcast Player é um arquivo do projeto', () => {
  const css = `${P}/devcast-player/style.css`;
  const fundos = [...ler(css).matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]);
  expect(fundos.filter((f) => /placehold\.it/.test(f))).toEqual([]);
  expect(faltando(fundos, css)).toEqual([]);
});

test('o Site de Viagens usa as fotos que já tem', () => {
  const fotos = [...ler(`${P}/site-viagens/src/assets/js/script.js`).matchAll(/img:\s*"(\.\/[^"]+)"/g)].map((m) => m[1]);
  expect(fotos).toHaveLength(5);
  expect(faltando(fotos, `${P}/site-viagens/index.html`)).toEqual([]);
});

test('aula 46: os dois botões funcionam e o acesso direto é bloqueado', async ({ page }) => {
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.setContent(ler(`${P}/aulas-fundamentais/aulas/aula46/index.html`));
  expect(erros).toEqual([]);
  await expect(page.locator('#display-publico')).toHaveText('Paciente: Douglas Novato');
  await page.getByRole('button', { name: /Acesso Direto/ }).click();
  await expect(page.locator('#log-terminal')).toContainText('BLOQUEADO');
  const aviso = page.waitForEvent('dialog').then(async (d) => { const m = d.message(); await d.accept(); return m; });
  await page.getByRole('button', { name: /Método Oficial/ }).click();
  expect(await aviso).toContain('Hipotermia Leve');
});
