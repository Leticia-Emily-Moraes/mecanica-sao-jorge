// Confere a especificação da F54 contra o código. Rodar: node --test docs/design/f54-spec.test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const ler = (caminho) => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const spec = ler('./F54-especificacao-pagamentos-pendentes.md');
const tokens = ler('../../apps/mobile/src/theme/tokens.ts');

/** Cor que o frame usa e o app ainda não tem: a especificação manda acrescentar. */
const CORES_NOVAS = ['#8C4A44'];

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

test('cores citadas existem nos tokens ou estão declaradas como novas', () => {
  const doApp = tokens.toUpperCase();
  for (const cor of new Set(spec.match(/#[0-9A-F]{6}\b/g))) {
    assert.ok(doApp.includes(cor) || CORES_NOVAS.includes(cor), `${cor} sem token`);
  }
});

test('contraste AA dos textos, igual ao declarado na seção 8', () => {
  const pares = [
    ['#1E3A3F', '#FFFFFF', '12,12'],
    ['#6E6A66', '#FFFFFF', '5,36'],
    ['#6E6A66', '#F7F5F2', '4,93'],
    ['#8C4A44', '#FFFFFF', '6,61'],
    ['#8A6A2F', '#FFFFFF', '5,02'],
  ];
  for (const [frente, fundo, declarado] of pares) {
    const valor = contraste(frente, fundo);
    assert.ok(valor >= 4.5, `${frente} sobre ${fundo}: ${valor.toFixed(2)}`);
    assert.equal(valor.toFixed(2).replace('.', ','), declarado, `${frente} sobre ${fundo}`);
  }
});

test('chaves de texto são únicas e não colidem com o dicionário atual', () => {
  const secao = spec.split('## 6. Textos')[1].split('## 7.')[0];
  const chaves = [...secao.matchAll(/^\| ([a-zA-Z.]+) \| .+ \|$/gm)].map(([, chave]) => chave);
  assert.equal(chaves.length, 28);
  assert.equal(new Set(chaves).size, chaves.length);
  assert.ok(!ler('../../apps/mobile/src/i18n/strings.ts').includes('inicio.pagamentos.'));
});

test('componentes, hooks e formatadores apontados existem', () => {
  const base = '../../apps/mobile/src/';
  const caminhos = [
    'components/garagem/garage-placeholder',
    'components/ui/button',
    'components/ui/inline-alert',
    'components/ui/screen-container',
    'hooks/use-paginated-list.ts',
    'hooks/use-refresh-on-focus.ts',
    'hooks/use-announce.ts',
    'hooks/use-authenticated-request.ts',
    'formatters/currency.ts',
    'formatters/order-date.ts',
    'formatters/order-number.ts',
  ];
  for (const caminho of caminhos) {
    assert.ok(existsSync(new URL(base + caminho, import.meta.url)), caminho);
  }
});

test('campos do item da lista batem com o DTO da API', () => {
  const dto = ler(
    '../../apps/api/src/main/java/br/com/mecanicasaojorge/api/dto/ParcelaListResponse.java',
  );
  const campos = [...dto.split('record ParcelaListResponse(')[1].matchAll(/\s(\w+)\s*[,)]/g)].map(
    ([, campo]) => campo,
  );
  assert.equal(campos.length, 10);
  for (const campo of campos) assert.ok(spec.includes(`\`${campo}\``), campo);
});

test('todo link de frame aponta para o nó escrito no texto', () => {
  const links = [...spec.matchAll(/\[(\d+):(\d+)\]\([^)]*node-id=(\d+)-(\d+)\)/g)];
  assert.equal(links.length, 10);
  for (const [, a, b, c, d] of links) assert.equal(`${a}:${b}`, `${c}:${d}`);
});
