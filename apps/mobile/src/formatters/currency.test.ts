import { formatarMoeda, preverDiferenca, preverProduto } from './currency';

describe('prévias em centavos', () => {
  it('should multiply and subtract without floating point error', () => {
    expect(preverProduto(85.1, 3)).toBe(255.3);
    expect(preverDiferenca(0.3, 0.1)).toBe(0.2);
  });

  it('should go below zero when the part is larger than the value', () => {
    expect(preverDiferenca(70, 120)).toBe(-50);
  });
});

describe('formatarMoeda', () => {
  it('should format a value in reais with a comma for cents', () => {
    expect(formatarMoeda(455).replace(/\s/g, ' ')).toBe('R$ 455,00');
  });

  it('should use a dot for thousands', () => {
    expect(formatarMoeda(1234.5).replace(/\s/g, ' ')).toBe('R$ 1.234,50');
  });
});
