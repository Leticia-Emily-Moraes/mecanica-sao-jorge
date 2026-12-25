// Testes de regressão do documento de design da F46.
// Só verificam o que está no repositório; não tocam o Figma.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const aqui = path.dirname(url.fileURLToPath(import.meta.url));
const doc = fs.readFileSync(path.join(aqui, 'F46-prototipo-inicio.md'), 'utf8');

const secao = (numero) => {
  const i = doc.indexOf(`\n## ${numero}.`);
  assert.ok(i >= 0, 'falta a seção ' + numero);
  const f = doc.indexOf('\n## ', i + 1);
  return doc.slice(i, f < 0 ? doc.length : f);
};

const linhas = (numero) => secao(numero).split('\n')
  .filter((l) => l.startsWith('| '))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

test('should list a unique node id for every frame', () => {
  const ids = linhas(3)
    .filter((c) => c.length === 3)
    .flatMap((c) => c[2].match(/\d+:\d+/g) ?? []);
  assert.equal(ids.length, 37);
  assert.equal(new Set(ids).size, ids.length);
});

test('should cover the four states of Garagem and Pagamentos with listed frames', () => {
  const codigos = new Set(linhas(3).map((c) => c[0]));
  const matriz = linhas(3).filter((c) => c.length === 5 && /^(Garagem|Pagamentos)$/.test(c[0]));
  assert.equal(matriz.length, 2);
  for (const [nome, ...estados] of matriz) {
    assert.equal(new Set(estados).size, 4, nome);
    for (const e of estados) assert.ok(codigos.has(e), `${nome}: ${e}`);
  }
});

test('should start the seven Present scripts on distinct listed nodes', () => {
  const roteiros = linhas(4).filter((c) => c[0].startsWith('F46 '));
  assert.equal(roteiros.length, 7);
  assert.equal(new Set(roteiros.map((c) => c[1])).size, 7);
  for (const [, no] of roteiros) assert.ok(secao(3).includes(no), no);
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
  const pares = linhas(8).filter((c) => c.length === 5 && c[1].startsWith('`#'));
  assert.equal(pares.length, 14);
  for (const [nome, frente, fundo, declarada, minimo] of pares) {
    const real = razao(frente.replaceAll('`', ''), fundo.replaceAll('`', ''));
    assert.ok(Math.abs(real - Number(declarada)) < 0.011, `${nome}: real ${real.toFixed(2)}`);
    assert.ok(real >= Number(minimo), nome);
  }
});

test('should key every new text with area.componente.texto', () => {
  const textos = linhas(7).filter((c) => c[0].startsWith('`'));
  assert.equal(textos.length, 29);
  for (const [chave] of textos) assert.match(chave, /^`[a-z]+\.[a-zA-Z]+\.[a-zA-Z]+`$/);
  assert.equal(new Set(textos.map((c) => c[0])).size, textos.length);
});

test('should link captures that exist as PNG files', () => {
  const capturas = [...doc.matchAll(/\((f46-capturas\/[^)]+\.png)\)/g)].map((m) => m[1]);
  assert.equal(capturas.length, 10);
  for (const c of capturas) {
    assert.equal(fs.readFileSync(path.join(aqui, c)).toString('latin1', 1, 4), 'PNG', c);
  }
});

test('should expect "Livre" for the free slot in the front story', () => {
  const produto = fs.readFileSync(path.join(aqui, '../product/F46-F51-fluxo-menu-principal.md'), 'utf8');
  const historia = produto.split('\n').find((l) => l.includes('US-INI-GAR-01'));
  assert.match(historia, /"Livre" na livre/);
  assert.doesNotMatch(produto, /Sem veículo"/);
});

test('should point to the existing vehicle form when the client has no vehicle', () => {
  const rota = path.join(aqui, '../../apps/mobile/app/(menu)/clientes/[clienteId]/veiculos/novo.tsx');

  assert.ok(fs.existsSync(rota), 'rota do cadastro de veículo');
  assert.match(secao(4), /"Adicionar veículo"[^\n]*`106:2334`/);
  assert.match(secao(4), /F35/);
  assert.match(secao(4), /F53/);
  assert.match(secao(4), /"Escolher outro cliente"[^\n]*O1/);
  assert.match(secao(8), /Adicionar veículo para/);
  assert.match(secao(8), /"Adicionar veículo" → "Escolher outro cliente" → "Cancelar"/);
});

test('should state criterion 7 and the out of scope list in the product story', () => {
  const produto = fs.readFileSync(path.join(aqui, '../product/F46-F51-fluxo-menu-principal.md'), 'utf8');
  const f46 = produto.split('\n## F46 ')[1].split('\n## ')[0];
  const fora = f46.split('### Fora do escopo')[1].split('###')[0];
  const criterio = f46.split('\n').find((l) => l.includes('US-INI-PROT-07'));

  assert.match(criterio ?? '', /Adicionar veículo/);
  assert.match(criterio ?? '', /não consigo confirmar/);
  assert.match(fora, /F35/);
  assert.match(fora, /F53/);
});

test('should use the card feature numbers when the story cites app and API code', () => {
  const produto = fs.readFileSync(path.join(aqui, '../product/F46-F51-fluxo-menu-principal.md'), 'utf8');

  assert.match(produto, /Código do app \(F47, F53, F54\) e API \(F48, F52\)/);
  assert.doesNotMatch(`${produto}\n${secao(4)}`, /\bF(49|50)\b/);
});

test('should keep every measured target at 44 px or more, except the covered back icon', () => {
  const alvos = secao(13).split('### Alvos medidos')[1].split('###')[0].split('\n')
    .filter((l) => /\d+ × \d+ \|$/.test(l));

  assert.ok(alvos.length >= 10);
  for (const linha of alvos) {
    const [largura, altura] = linha.match(/(\d+) × (\d+) \|$/).slice(1).map(Number);
    if (linha.includes('coberto pela área')) continue;
    assert.ok(largura >= 44 && altura >= 44, linha);
  }
});

const problemasDaAprovacao = (campos) => {
  if (campos.get('Situação') === 'Pendente') return campos.get('Data') ? ['data sem aprovação'] : [];
  return [
    campos.get('Situação') !== 'Aprovado' && 'situação desconhecida',
    campos.get('Quem aprova (papel)') !== 'Product Owner' && 'papel',
    !/^\d{4}-\d{2}-\d{2}$/.test(campos.get('Data')) && 'data',
    !campos.get('Frames aprovados') && 'frames',
    /^($|Não criada)/.test(campos.get('Versão nomeada no Figma')) && 'versão',
  ].filter(Boolean);
};

const aprovado = (versao) => new Map([
  ['Quem aprova (papel)', 'Product Owner'],
  ['Situação', 'Aprovado'],
  ['Data', '2000-01-01'],
  ['Frames aprovados', 'A1'],
  ['Versão nomeada no Figma', versao],
]);

test('should have a consistent approval record when the document is read', () => {
  const campos = new Map(linhas(10).map(([campo, valor]) => [campo, valor]));

  assert.deepEqual(problemasDaAprovacao(campos), []);
});

test('should accept the approval when date, frames and named version are recorded', () => {
  assert.deepEqual(problemasDaAprovacao(aprovado('F46 aprovado')), []);
});

test('should report the version when an approval has no named version', () => {
  assert.deepEqual(problemasDaAprovacao(aprovado('Não criada: falta aprovar')), ['versão']);
});
