// Testes de regressão do PRD da F27 (docs/product/F27-prototipo-catalogo-estoque.md).
// Só verificam o que está no repositório; não tocam o Figma.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const aqui = path.dirname(url.fileURLToPath(import.meta.url));
const prd = fs.readFileSync(path.join(aqui, 'F27-prototipo-catalogo-estoque.md'), 'utf8');

const blocos = [...prd.matchAll(/```gherkin\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n');
const cenarios = blocos
  .split(/\n(?=# US-PROTO-CAT-)/)
  .filter((c) => c.trim().startsWith('# US-PROTO-CAT-'));
const ids = cenarios.map((c) => c.match(/^# (US-PROTO-CAT-\d+[a-z]?)/)[1]);

const secao = (ini, fim) => prd.slice(prd.indexOf(ini), fim ? prd.indexOf(fim) : undefined);
const linear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const canal = (hex, i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255);
const luminancia = (hex) => 0.2126 * canal(hex, 1) + 0.7152 * canal(hex, 3) + 0.0722 * canal(hex, 5);
const razao = (a, b) => (Math.max(luminancia(a), luminancia(b)) + 0.05) / (Math.min(luminancia(a), luminancia(b)) + 0.05);
const numeros = (texto, prefixo) => [...texto.matchAll(new RegExp('^\\| (' + prefixo + '\\d+) \\|', 'gm'))].map((m) => m[1]);
const sequencia = (lista, prefixo) => lista.forEach((x, i) => assert.equal(x, prefixo + (i + 1)));

test('should cover criteria 01 to 15 with at least one scenario each', () =>
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].forEach((n) =>
    assert.ok(ids.some((i) => i.startsWith('US-PROTO-CAT-' + String(n).padStart(2, '0'))), 'falta cenário ' + n)));

test('should have unique scenario ids', () => assert.equal(new Set(ids).size, ids.length));

test('should have Dado, Quando and Então in every scenario', () =>
  cenarios.forEach((c) => [/^\s*Dado /m, /^\s*Quando /m, /^\s*Então /m].forEach((re) => assert.match(c, re, c.split('\n')[0]))));

test('should cover the error scenarios of form and movement', () =>
  ['09a', '09b', '09c', '10a', '10b', '10c', '10d'].forEach((id) => assert.ok(ids.includes('US-PROTO-CAT-' + id), 'falta ' + id)));

test('should number assumptions A1.. without gaps or repeats', () =>
  (assert.ok(numeros(secao('## 6. Premissas', '## 7. Dúvidas'), 'A').length >= 8),
  sequencia(numeros(secao('## 6. Premissas', '## 7. Dúvidas'), 'A'), 'A')));

test('should number doubts D1.. without gaps or repeats', () =>
  (assert.ok(numeros(secao('## 7. Dúvidas', '## 8.'), 'D').length >= 8),
  sequencia(numeros(secao('## 7. Dúvidas', '## 8.'), 'D'), 'D')));

test('should state the F16 contract: 400 ESTOQUE_INSUFICIENTE on field quantidade, not 409', () =>
  (assert.match(prd, /400 `ESTOQUE_INSUFICIENTE`/),
  assert.match(prd, /campo `quantidade`/),
  assert.doesNotMatch(cenarios.join('\n'), /responde 409 .*ESTOQUE/)));

test('should require motivo for every movement type', () => assert.match(prd, /motivo é obrigatório em todo tipo/i));

test('should keep the part edit screen without quantity and without status switch', () =>
  (assert.match(prd, /sem campo de quantidade/), assert.match(prd, /sem interruptor de situação/)));

test('should reproduce the inactive badge contrast that fails AA (4.44)', () =>
  (assert.ok(razao('#6E6A66', '#EDE9E4') < 4.5),
  assert.ok(razao('#6E6A66', '#EDE9E4') > 4.43 && razao('#6E6A66', '#EDE9E4') < 4.45),
  assert.match(prd, /4,44:1/)));

test('should reproduce the primary alert contrast the PRD relies on', () =>
  (assert.ok(razao('#B5453D', '#FFFFFF') >= 4.5),
  assert.ok(razao('#B5453D', '#1E3A3F') < 3),
  assert.match(prd, /texto primary sobre fundo petro não passa/)));

test('should keep the approval as not approved while the named version link is missing', () =>
  (assert.match(secao('## 12. Registro de aprovação'), /Não aprovado/),
  assert.doesNotMatch(secao('## 12. Registro de aprovação'), /figma\.com\/design\/\S*version/i)));

test('should record the measured base distance instead of the briefing 91', () =>
  (assert.match(prd, /307/), assert.match(prd, /não se reproduz/)));

test('should register purpose, legal basis and retention for the personal data touched', () =>
  [/Finalidade/, /art\. 7º, IX/, /Retenção/].forEach((re) => assert.match(secao('## 10. Dados pessoais', '## 11.'), re)));

test('should not contain CPF, e-mail or phone', () =>
  [/\d\d\d\.\d\d\d\.\d\d\d-\d\d/, /[\w.+-]+@[\w-]+\.[\w.]+/, /\(\d\d\)\s?\d\d\d\d\d?-\d\d\d\d/].forEach((re) => assert.doesNotMatch(prd, re)));

test('should print candidate colors for the inactive badge (informative)', () =>
  ['#6B6762', '#68645F', '#66625E', '#625E5A'].forEach((c) => console.log('candidato ' + c + ' sobre #EDE9E4 = ' + razao(c, '#EDE9E4').toFixed(2))));
