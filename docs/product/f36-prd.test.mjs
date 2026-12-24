import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const api = '../../apps/api/src/main/java/br/com/mecanicasaojorge/api/';
const prd = read('F36-front-catalogo-estoque.md');

const headings = prd.split('\n').map((line) => line.trim()).filter((line) => line.startsWith('# US-'));
const found = new Set(headings.flatMap((line) =>
  line.split('FRONT-')[1].split(' ').slice(0, 3)
    .filter((word) => /^\d\d$/.test(word))
    .map((n) => line.split(' ')[1].slice(0, -2) + n)));
const ids = (area, total) => Array.from(Array(total), (_, i) => 'US-' + area + '-' + String(i + 1).padStart(2, '0'));

test('every card criterion has a scenario heading', () =>
  assert.deepEqual(
    ids('CAT-FRONT', 14).concat(ids('PEC-FRONT', 12)).filter((id) => !found.has(id)),
    []));

test('D1 matches the reason limit of the F16 request', () =>
  assert.ok(prd.includes('motivo 1 a ' +
    read(api + 'dto/MovimentacaoEstoqueRequest.java').match(/MOTIVO_MAX = (\d+)/)[1] +
    ' após aparar')));

test('B2 still holds: no cost on the part list and no GET by id', () =>
  assert.deepEqual(
    [
      read(api + 'dto/PecaListResponse.java').includes('BigDecimal custo'),
      read(api + 'controller/PecaController.java').includes('@GetMapping("/' + String.fromCharCode(123)),
      read(api + 'dto/PecaAtualizarRequest.java').includes('BigDecimal custo'),
    ],
    [false, false, true]));

test('insufficient stock key matches the API', () =>
  assert.ok(prd.includes(
    read(api + 'exception/EstoqueInsuficienteException.java').match(/CHAVE = "([^"]+)"/)[1])));

test('every API error key cited in the PRD exists in the API', () => {
  const sources = fs.readdirSync(new URL(api, import.meta.url), { recursive: true })
    .filter((file) => file.endsWith('.java'))
    .map((file) => read(api + file))
    .join('\n');
  const keys = prd.match(/\b(servico|peca|movimentacao)\.form\.[A-Za-z]+(\.[A-Za-z]+)?/g);
  assert.ok(keys.length > 0);
  assert.deepEqual([...new Set(keys)].filter((key) => !sources.includes('"' + key + '"')), []);
});

test('the three slices are present', () =>
  assert.deepEqual(
    ['### Fatia 1: Serviços', '### Fatia 2: Peças', '### Fatia 3: Movimentação e histórico']
      .filter((title) => !prd.includes(title)),
    []));
