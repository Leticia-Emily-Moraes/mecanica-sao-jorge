// Testes de regressão do documento da F27 (US-PROTO-CAT-04, 10 e 11).
// Só verificam o que está no repositório; não tocam o Figma.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const lerDoc = (relativo) =>
  readFileSync(fileURLToPath(new URL(relativo, import.meta.url)), 'utf8');

const designDoc = lerDoc('../F27-prototipo-catalogo-estoque.md');
const figmaDoc = lerDoc('../figma.md');
const secaoFigma = figmaDoc.slice(figmaDoc.indexOf('### F27'));

describe('tabela de frames do doc da F27', () => {
  const secao4 = designDoc.slice(
    designDoc.indexOf('## 4. Os frames'),
    designDoc.indexOf('## 5.'),
  );
  const linhas = secao4.split('\n').filter((l) => /^\|/.test(l) && /`\d+:\d+`/.test(l));
  const codigos = linhas.map((l) => l.match(/^\|\s*([SPM]\d+)\s*\|/)?.[1]);

  it('should list 48 screen frames when counting the table rows', () => {
    assert.equal(linhas.length, 48);
    assert.ok(codigos.every(Boolean), 'toda linha precisa de código S, P ou M');
  });

  it('should have unique node ids and unique codes when listing the frames', () => {
    const ids = linhas.map((l) => l.match(/`(\d+:\d+)`/)[1]);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(new Set(codigos).size, codigos.length);
  });

  it('should split the frames into 18 services, 20 parts and 10 movements when grouping by code', () => {
    const conta = (p) => codigos.filter((c) => c.startsWith(p)).length;
    assert.equal(conta('S'), 18);
    assert.equal(conta('P'), 20);
    assert.equal(conta('M'), 10);
  });

  it('should list the 5 frames added in the 22/12 round when reading the table', () => {
    for (const novo of ['M9', 'M10', 'S18', 'P19', 'P20']) {
      assert.ok(codigos.includes(novo), `falta o frame ${novo}`);
    }
  });

  it('should align M5 to the F16 contract (400 ESTOQUE_INSUFICIENTE, 409 only for lock) when reading the docs', () => {
    assert.match(designDoc, /400 `ESTOQUE_INSUFICIENTE`/);
    assert.match(designDoc, /409 `GRAVACAO_SIMULTANEA`/);
    assert.doesNotMatch(designDoc, /saída maior que o saldo \(409\)/);
    assert.doesNotMatch(secaoFigma, /409 em M5/);
  });

  it('should list the 7 frames added after the review when reading the table', () => {
    for (const novo of ['S14', 'S15', 'S16', 'S17', 'P16', 'P17', 'P18']) {
      assert.ok(codigos.includes(novo), `falta o frame ${novo}`);
    }
  });
});

describe('dados fictícios e privacidade no doc da F27', () => {
  const texto = `${designDoc}\n${secaoFigma}`;

  it('should not contain CPF, e-mail or phone when scanning the docs', () => {
    assert.doesNotMatch(texto, /\d{3}\.\d{3}\.\d{3}-\d{2}/);
    assert.doesNotMatch(texto, /[\w.-]+@[\w.-]+\.[a-z]+/i);
    assert.doesNotMatch(texto, /\(\d{2}\) \d{4,5}-\d{4}/);
  });

  it('should not contain Figma account identifiers when scanning the docs', () => {
    assert.doesNotMatch(texto, /user_id/i);
    assert.doesNotMatch(texto, /team::|organization::/);
    assert.doesNotMatch(texto, /\b\d{17,}\b/);
  });
});

describe('estado de aprovação no doc da F27', () => {
  it('should state the approval with reservations and its date when reading the header', () => {
    assert.match(designDoc, /aprovado com ressalvas pela pessoa em 2026-11-24/);
    assert.doesNotMatch(designDoc, /AGUARDANDO APROVAÇÃO/);
  });

  it('should record the F39 exception, the confirmed premises and the owners in figma.md', () => {
    assert.match(secaoFigma, /Exceção da F39/);
    assert.match(secaoFigma, /saída maior que o saldo bloqueia/);
    assert.match(secaoFigma, /Pendências com dono/);
    assert.match(secaoFigma, /2026-11-24/);
    assert.match(secaoFigma, /node-id=191-4113/);
  });

  it('should not claim that Present mode was opened when reading the navigation section', () => {
    assert.match(designDoc, /O MCP não aciona o modo Present/);
  });

  it('should state 43 as the current frame count in figma.md without a stale 36 when reading the F27 section', () => {
    assert.match(secaoFigma, /43 frames de tela/);
    assert.match(secaoFigma, /Contagem vigente: 43/);
    assert.doesNotMatch(secaoFigma, /: 36 frames de alta fidelidade/);
  });

  it('should keep the gate not released and doubt 5 as an unconfirmed premise when reading the 2026-12-22 review', () => {
    assert.match(secaoFigma, /Estado do gate \(ADR-007\): NÃO liberado/);
    assert.match(secaoFigma, /Premissa do ESQUADRO/);
    assert.match(secaoFigma, /Não confirmada pela pessoa/i);
    assert.match(secaoFigma, /não existe captura anterior/);
  });

  it('should link the figma.md section to the F27 doc and to the section node', () => {
    assert.match(secaoFigma, /191:4113/);
    assert.match(secaoFigma, /F27-prototipo-catalogo-estoque\.md/);
  });
});
