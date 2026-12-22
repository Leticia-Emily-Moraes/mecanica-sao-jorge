// Reproduz as razões de contraste da folha de foco F27-F (seção 8 do doc da F27).
// Usa os hex de apps/mobile/src/theme/tokens.ts; NÃO lê o Figma. Prova a aritmética, não os nós.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const PETRO = '#1E3A3F';
const PRIMARY = '#B5453D';
const BRANCO = '#FFFFFF';
const FUNDO = '#F7F5F2';

const luminancia = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const razao = (a, b) => {
  const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return Number((((maior + 0.05) / (menor + 0.05))).toFixed(2));
};

describe('contraste do anel de foco da F27', () => {
  it('should measure 11.14 when ring petro sits on the screen background', () => {
    assert.equal(razao(PETRO, FUNDO), 11.14);
  });
  it('should measure 12.12 when ring petro sits on a white card', () => {
    assert.equal(razao(PETRO, BRANCO), 12.12);
  });
  it('should measure 12.12 when white ring sits on the petro header', () => {
    assert.equal(razao(BRANCO, PETRO), 12.12);
  });
  it('should measure 4.97 when primary border sits on the screen background', () => {
    assert.equal(razao(PRIMARY, FUNDO), 4.97);
  });
  it('should measure 5.41 when primary border sits on white', () => {
    assert.equal(razao(PRIMARY, BRANCO), 5.41);
  });
  it('should stay at or above 3:1 when checking every ring pair (WCAG 1.4.11)', () => {
    for (const [a, b] of [[PETRO, FUNDO], [PETRO, BRANCO], [BRANCO, PETRO], [PRIMARY, FUNDO], [PRIMARY, BRANCO]]) {
      assert.ok(razao(a, b) >= 3);
    }
  });
  it('should fail AA when primary text sits on petro (premise 5: not used)', () => {
    assert.ok(razao(PRIMARY, PETRO) < 4.5);
  });
  it('should pass AA when primary text sits on a light background (alert Estoque baixo)', () => {
    assert.ok(razao(PRIMARY, BRANCO) >= 4.5);
    assert.ok(razao(PRIMARY, FUNDO) >= 4.5);
  });
});
