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
    // tipo, valor, descrição (obrigatória e longa) e data
    assert.equal(chavesDe('financeiro.manual.erro.').filter((c) => !c.endsWith('.salvar')).length, 5);
  });

  test('should not offer edit or reversal when an entry is shown', () => {
    for (const [chave, texto] of chaves) assert.doesNotMatch(`${chave} ${texto}`, /editar|estorn|excluir/i);
  });

  test('should key the back button name when the header has an icon-only control', () => {
    assert.ok([...chaves.values()].includes('Voltar'));
  });
});

describe('F29 foco', () => {
  test('should annotate a focus layer when a frame has controls', () => {
    const camadas = doc.match(/Camadas de foco[^\n]+/)[0].match(/F[PRLMD]\d/g);
    for (const frame of ['FP5', 'FL4', 'FD4', 'FD5']) assert.ok(camadas.includes(frame), frame);
  });
});

// Segunda rodada do QA: defeitos abertos ficam em `todo` até a correção.
describe('F29 formato com sinal', () => {
  const brl = (opcoes) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', ...opcoes });

  test('should glue a hyphen to the currency symbol when signDisplay formats a negative value', () => {
    assert.equal(brl({ signDisplay: 'always' }).format(-86.9).replace(/\u00a0/g, ' '), '-R$ 86,90');
  });

  test(
    'should not prescribe signDisplay when the Figma text separates sign and currency',
    { todo: 'F29-12: a regra da seção 10 não produz o texto desenhado' },
    () => assert.doesNotMatch(doc.match(/## 10\.[\s\S]+?\n## 11\./)[0], /signDisplay/),
  );
});

describe('F29 lacunas de contrato e de texto', () => {
  const migracoes = () => {
    const pasta = path.join(aqui, '../../apps/api/src/main/resources/db/migration');
    return fs.readdirSync(pasta).map((n) => fs.readFileSync(path.join(pasta, n), 'utf8')).join('\n');
  };

  test(
    'should have a description column when the entry list shows a description',
    { todo: 'F29-13: financeiro.descricao não existe e a F22 não a grava' },
    () => assert.match(migracoes(), /ALTER TABLE financeiro[^;]*ADD COLUMN descricao/i),
  );

  test(
    'should key the origin values when the detail shows them',
    { todo: 'F29-14: "Pagamento da OS" e "Manual" sem chave' },
    () => {
      for (const texto of ['Pagamento da OS', 'Manual']) assert.ok([...chaves.values()].includes(texto), texto);
    },
  );

  test(
    'should have a message when the installment is already paid at submit time',
    { todo: 'F29-15: 422 PARCELA_QUITADA sem desenho' },
    () => assert.ok([...chaves.values()].some((texto) => /já está quitada/.test(texto))),
  );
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
