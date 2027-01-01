import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { extname } from 'node:path';

const TIPOS = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
};

// Cada leitura do Git para o teste por um instante: o arquivo lido uma vez fica na memória
const lidos = new Map();

function lerDoGit(arquivo) {
  if (!lidos.has(arquivo)) {
    lidos.set(arquivo, execFileSync('git', ['show', `HEAD:${arquivo}`], { maxBuffer: 2e7, stdio: ['ignore', 'pipe', 'ignore'] }));
  }
  return lidos.get(arquivo);
}

// A CI não baixa todas as pastas: o arquivo que falta no checkout vem do próprio Git, na versão do commit
export const servirDoGit = (context) => context.route((url) => url.hostname === '127.0.0.1', async (rota) => {
  const arquivo = decodeURIComponent(new URL(rota.request().url()).pathname).slice(1);
  if (!TIPOS[extname(arquivo)] || existsSync(arquivo)) return rota.fallback();
  try {
    return await rota.fulfill({ contentType: TIPOS[extname(arquivo)], body: lerDoGit(arquivo) });
  } catch {
    return rota.fallback();
  }
});
