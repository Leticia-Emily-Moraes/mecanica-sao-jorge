// Testes de regressão do documento de design da F29.
// Só verificam o que está no repositório; não tocam o Figma.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const aqui = path.dirname(url.fileURLToPath(import.meta.url));
const ler = (relativo) => fs.readFileSync(path.join(aqui, relativo), 'utf8');

const doc = ler('F29-prototipo-financeiro.md');

const secao = (numero) => {
  const i = doc.indexOf(`\n## ${numero}.`);
  assert.ok(i >= 0, 'falta a seção ' + numero);
  const f = doc.indexOf('\n## ', i + 1);
  return doc.slice(i, f < 0 ? doc.length : f);
};

const frames = new Map(
  [...secao(4).matchAll(/^\| (F[PRLMD]\d) \| [^|]+\| \[`(\d+:\d+)`\]\(([^)]+)\) \|$/gm)]
    .map((m) => [m[1], { id: m[2], link: m[3] }]),
);

test('should list the 29 frames with a matching Figma link each', () => {
  assert.equal(frames.size, 29);
  assert.equal(new Set([...frames.values()].map((f) => f.id)).size, 29);
  for (const { id, link } of frames.values()) {
    assert.equal(link, `https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=${id.replace(':', '-')}`);
  }
});

test('should cover the four states of the five screens with listed frames', () => {
  const linhas = secao(9).split('\n').filter((l) => /^\| (Parcelas|Registrar|Lançamento|Detalhe)/.test(l));
  assert.equal(linhas.length, 5);
  for (const linha of linhas) {
    const celulas = linha.split('|').slice(2, 6);
    for (const celula of celulas) {
      const codigos = celula.match(/F[PRLMD]\d/g);
      assert.ok(codigos, 'estado sem frame: ' + linha);
      for (const c of codigos) assert.ok(frames.has(c), 'frame não listado: ' + c);
    }
  }
});

const luminancia = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const razao = (a, b) => {
  const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
};

test('should match the documented contrast ratios and meet WCAG AA', () => {
  const pares = [...secao(12).matchAll(/^\| [^|]+\| `(#[0-9A-F]{6})` \| `(#[0-9A-F]{6})` \| ([\d.]+) \| ([\d.]+) \|$/gm)];
  assert.equal(pares.length, 13);
  for (const [linha, frente, fundo, declarada, minimo] of pares) {
    const real = razao(frente, fundo);
    assert.ok(Math.abs(real - Number(declarada)) < 0.011, `${linha} → real ${real.toFixed(2)}`);
    assert.ok(real >= Number(minimo), linha);
  }
});

test('should key every text with area.componente.texto', () => {
  const chaves = [...secao(11).matchAll(/^\| `([^`]+)`[^|]*\| [^|]+\|$/gm)].map((m) => m[1]);
  const linhas = secao(11).split('\n').filter((l) => l.startsWith('| `'));
  assert.ok(linhas.length > 0);
  assert.equal(chaves.length, linhas.length, 'há linha de chave fora do formato');
  assert.equal(new Set(chaves).size, chaves.length, 'chave repetida');
  for (const chave of chaves) assert.match(chave, /^[a-z]+(\.[a-zA-Z]+)+$/);
});

test('should reuse the F28 texts without changing them', () => {
  const tabela = (texto) => new Map([...texto.matchAll(/^\| `([^`]+)` \| ([^|]+?) \|$/gm)].map((m) => [m[1], m[2]]));
  const f28 = tabela(ler('F28-textos-i18n.md'));
  const f29 = tabela(secao(11));
  const comuns = [...f29.keys()].filter((c) => f28.has(c));
  assert.ok(comuns.length >= 20, 'só ' + comuns.length + ' chaves em comum');
  for (const chave of comuns) assert.equal(f29.get(chave), f28.get(chave), chave);
});

test('should not carry CPF, phone or email', () => {
  assert.doesNotMatch(doc, /\d{3}\.\d{3}\.\d{3}-\d{2}/);
  assert.doesNotMatch(doc, /\(\d{2}\)\s?\d{4,5}-\d{4}/);
  assert.doesNotMatch(doc, /[\w.+-]+@[\w-]+\.\w{2,}/);
});

test('should keep the approval pending and record the F39 blocker', () => {
  assert.match(doc, /AGUARDANDO APROVAÇÃO\. Não aprovado\./);
  assert.match(secao(1), /F39[^\n]+sem registro de aprovação/);
});
