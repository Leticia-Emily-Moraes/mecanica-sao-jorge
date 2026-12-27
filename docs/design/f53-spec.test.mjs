// Confere a especificação da F53 contra o código do app. Rodar: node --test docs/design/f53-spec.test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const ler = (caminho) => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const spec = ler('./F53-especificacao-garagem.md');
const tokens = ler('../../apps/mobile/src/theme/tokens.ts');

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a, b) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

test('cores citadas existem nos tokens do app', () => {
  const citadas = new Set(spec.match(/#[0-9A-F]{6}\b/g));
  const doApp = tokens.toUpperCase();
  for (const cor of citadas) assert.ok(doApp.includes(cor), `${cor} não está em tokens.ts`);
});

test('contraste AA de texto (4,5) e da barra (3)', () => {
  const texto = [
    ['#1E3A3F', '#FFFFFF'],
    ['#1E3A3F', '#F7F5F2'],
    ['#1E3A3F', '#EDE9E4'],
    ['#6E6A66', '#FFFFFF'],
    ['#6E6A66', '#F7F5F2'],
    ['#FFFFFF', '#1E3A3F'],
    ['#FFFFFF', '#B5453D'],
  ];
  for (const [frente, fundo] of texto) {
    const valor = contraste(frente, fundo);
    assert.ok(valor >= 4.5, `${frente} sobre ${fundo}: ${valor.toFixed(2)}`);
  }
  for (const frente of ['#1E3A3F', '#8C8780']) {
    const valor = contraste(frente, '#F7F5F2');
    assert.ok(valor >= 3, `${frente}: ${valor.toFixed(2)}`);
  }
});

test('chaves de texto da seção 6 são únicas e têm texto', () => {
  const secao = spec.split('## 6. Textos')[1].split('## 7.')[0];
  const linhas = [...secao.matchAll(/^\| ([a-zA-Z.]+) \| (.+) \|$/gm)].filter(
    ([, chave]) => chave !== 'Chave',
  );
  const chaves = linhas.map(([, chave]) => chave);
  assert.ok(chaves.length >= 40, `só ${chaves.length} chaves`);
  assert.equal(new Set(chaves).size, chaves.length);
});

test('componentes e hooks apontados para reaproveitar existem', () => {
  const base = '../../apps/mobile/src/';
  const caminhos = [
    'components/ui/screen-header',
    'components/ui/screen-container',
    'components/ui/button',
    'components/ui/confirm-dialog',
    'components/ui/status-badge',
    'components/ui/inline-notice',
    'components/ui/inline-alert',
    'components/ui/state-view',
    'components/ui/search-field',
    'components/ui/list-row',
    'components/ui/vehicle-tile',
    'components/clientes/client-row',
    'components/clientes/client-search-bar',
    'hooks/use-paginated-list.ts',
    'hooks/use-client-vehicles.ts',
    'hooks/use-refresh-on-focus.ts',
    'hooks/use-restore-focus-on-close.ts',
    'hooks/use-announce.ts',
    'hooks/use-form-submit.ts',
  ];
  for (const caminho of caminhos) {
    assert.ok(existsSync(new URL(base + caminho, import.meta.url)), caminho);
  }
});
