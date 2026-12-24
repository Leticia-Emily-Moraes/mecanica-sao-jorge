// QA da F29: confere a especificação contra contratos do repositório. Não toca o Figma.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const aqui = path.dirname(url.fileURLToPath(import.meta.url));
const ler = (relativo) => fs.readFileSync(path.join(aqui, relativo), 'utf8');

const doc = ler('F29-prototipo-financeiro.md');
const migration = ler('../../apps/api/src/main/resources/db/migration/V2__criar_schema_oficina.sql');
const chaves = new Map(
  [...doc.matchAll(/^\| `([a-z]+(?:\.[a-zA-Z]+)+)` \| (.+?) \|$/gm)].map((m) => [m[1], m[2]]),
);
const chavesDe = (prefixo) => [...chaves.keys()].filter((c) => c.startsWith(prefixo));
const valoresDoCheck = (nome) =>
  [...migration.match(new RegExp(`${nome} CHECK \\(\\w+ IN \\(([^)]+)\\)`))[1].matchAll(/'(\w+)'/g)]
    .map((m) => m[1].toLowerCase())
    .sort();
const sufixos = (prefixo) => chavesDe(prefixo).map((c) => c.slice(prefixo.length).toLowerCase()).sort();

describe('F29 contra o schema V2', () => {
  test('should offer the same payment methods when compared with the database check', () => {
    assert.deepEqual(sufixos('financeiro.pagamento.forma.').filter((s) => s !== 'rotulo'), valoresDoCheck('ck_pagamento_forma'));
  });

  test('should offer the same entry types when compared with the database check', () => {
    assert.deepEqual(sufixos('financeiro.manual.tipo.').filter((s) => s !== 'rotulo'), valoresDoCheck('ck_financeiro_tipo'));
  });
});

describe('F29 textos', () => {
  test('should have one error message per field when the manual entry is invalid', () => {
    assert.equal(chavesDe('financeiro.manual.erro.').filter((c) => !c.endsWith('.salvar')).length, 4);
  });

  test('should not offer edit or reversal when an entry is shown', () => {
    for (const [chave, texto] of chaves) assert.doesNotMatch(`${chave} ${texto}`, /editar|estorn|excluir/i);
  });

  test('should key the back button name when the header has an icon-only control', { todo: 'achado F29-05' }, () => {
    assert.ok([...chaves.values()].includes('Voltar'));
  });
});

describe('F29 foco', () => {
  test('should annotate a focus layer when a frame has controls', { todo: 'achado F29-03: 5 de 29 frames' }, () => {
    const camadas = doc.match(/Camadas de foco[^\n]+/)[0].match(/F[PRLMD]\d/g);
    for (const frame of ['FP5', 'FL4', 'FD4', 'FD5']) assert.ok(camadas.includes(frame), frame);
  });
});

// Regra para a F43: vencimento é LocalDate ("2026-11-10"), não instante.
describe('data de vencimento no fuso da oficina', () => {
  const formatar = (timeZone) =>
    new Intl.DateTimeFormat('pt-BR', { timeZone }).format(new Date('2026-11-10'));

  test('should show the previous day when a date-only value is formatted in Sao Paulo', () => {
    assert.equal(formatar('America/Sao_Paulo'), '09/11/2026');
  });

  test('should keep the day when a date-only value is formatted in UTC', () => {
    assert.equal(formatar('UTC'), '10/11/2026');
  });
});
