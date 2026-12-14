// Testes de regressão do documento da F26 (US-PROTO-CLV-08 e 14).
// Só verificam o que está no repositório; não tocam o Figma.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const lerDoc = (relativo) =>
  readFileSync(fileURLToPath(new URL(relativo, import.meta.url)), 'utf8');

const designDoc = lerDoc('../F26-prototipo-clientes-veiculos.md');
// O PRD também carrega dados de exemplo (CPF, e-mail, telefone): entra só na varredura de dado fictício (VG-12).
// Fica fora da varredura de identificadores de conta, porque o PRD cita "user_id" ao descrever a regra.
const prdDoc = lerDoc('../../product/F26-prototipo-clientes-veiculos.md');
const dadosDoc = `${designDoc}\n${prdDoc}`;
const figmaDoc = lerDoc('../figma.md');
const secaoFigma = figmaDoc.slice(figmaDoc.indexOf('### F26'));

function digitoVerificador(digitos, tamanho) {
  let soma = 0;
  for (let i = 0; i < tamanho; i++) soma += digitos[i] * (tamanho + 1 - i);
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

function cpfValido(texto) {
  const d = texto.replace(/\D/g, '').split('').map(Number);
  if (d.length !== 11 || d.every((x) => x === d[0])) return false;
  return digitoVerificador(d, 9) === d[9] && digitoVerificador(d, 10) === d[10];
}

describe('dados fictícios do doc da F26', () => {
  it('should reject every CPF written in the design doc when checking verifier digits', () => {
    const cpfs = dadosDoc.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? [];
    assert.ok(cpfs.length >= 3, 'esperava ao menos 3 CPFs de exemplo no doc');
    const validos = cpfs.filter(cpfValido);
    assert.deepEqual(validos, []);
  });

  it('should accept a CPF with valid verifier digits and reject the frame CPF when the checker is wired correctly', () => {
    // O CPF válido é calculado em memória: nenhum CPF com dígitos válidos fica escrito no repositório.
    const base = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const d10 = digitoVerificador(base, 9);
    const d11 = digitoVerificador([...base, d10], 10);
    assert.equal(cpfValido([...base, d10, d11].join('')), true);
    assert.equal(cpfValido('123.456.789-00'), false);
  });

  it('should end every e-mail with @example.com when the doc lists e-mails', () => {
    const emails = dadosDoc.match(/[\w.-]+@[\w.-]+\.[a-z]+/gi) ?? [];
    assert.ok(emails.length > 0);
    const fora = emails.filter((e) => !e.endsWith('@example.com'));
    assert.deepEqual(fora, []);
  });

  it('should follow the (11) 90000-000N pattern when the doc lists phones', () => {
    const telefones = dadosDoc.match(/\(\d{2}\) \d{5}-\d{4}/g) ?? [];
    assert.ok(telefones.length > 0);
    const fora = telefones.filter((t) => !/^\(11\) 90000-000\d$/.test(t));
    assert.deepEqual(fora, []);
  });
});

describe('identificadores de conta nos docs da F26 (US-PROTO-CLV-14)', () => {
  it('should not contain Figma account identifiers when scanning the design doc and figma.md section', () => {
    const texto = `${designDoc}\n${secaoFigma}`;
    assert.doesNotMatch(texto, /user_id/i);
    assert.doesNotMatch(texto, /team::/);
    assert.doesNotMatch(texto, /\b\d{17,}\b/);
  });
});

describe('tabela de frames do doc da F26', () => {
  const secao5 = designDoc.slice(
    designDoc.indexOf('## 5. Os frames'),
    designDoc.indexOf('## 6.'),
  );
  const linhas = secao5.split('\n').filter((l) => /^\|/.test(l) && /`\d+:\d+`/.test(l));
  const telas = linhas.filter((l) => /\|\s*(L|D|V|C|E|N|M|X)\d\s*\|/.test(l));

  it('should list 39 screen frames when counting the table rows', () => {
    assert.equal(telas.length, 39);
  });

  it('should have unique node ids and unique codes when listing the frames', () => {
    const ids = linhas.map((l) => l.match(/`(\d+:\d+)`/)[1]);
    assert.equal(new Set(ids).size, ids.length);
    const codigos = telas.map((l) => l.match(/\|\s*([LDVCENMX]\d)\s*\|/)[1]);
    assert.equal(new Set(codigos).size, codigos.length);
  });
});
