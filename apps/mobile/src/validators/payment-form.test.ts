import { validarPagamento } from './payment-form';

const HOJE = '2026-11-18';
const VALIDO = { valor: '40,50', formaPagamento: 'PIX', data: '18/11/2026' } as const;

describe('validarPagamento', () => {
  it('should accept a comma as the decimal separator', () => {
    expect(validarPagamento(VALIDO, HOJE)).toEqual({});
  });

  it.each(['', '0', '0,00', '-5', 'abc'])('should reject the value when it is "%s"', (valor) => {
    expect(validarPagamento({ ...VALIDO, valor }, HOJE)).toEqual({
      valor: 'fin.pagamento.erroValor',
    });
  });

  it('should require a payment method', () => {
    expect(validarPagamento({ ...VALIDO, formaPagamento: '' }, HOJE)).toEqual({
      formaPagamento: 'fin.pagamento.erroForma',
    });
  });

  it.each(['', '31/02/2026', '18/11'])('should reject the date when it is "%s"', (data) => {
    expect(validarPagamento({ ...VALIDO, data }, HOJE)).toEqual({
      data: 'fin.pagamento.erroData',
    });
  });

  it('should reject a future date', () => {
    expect(validarPagamento({ ...VALIDO, data: '19/11/2026' }, HOJE)).toEqual({
      data: 'fin.pagamento.erroDataFutura',
    });
  });
});
