import { validarPeriodo } from './period-filter';

describe('validarPeriodo', () => {
  it('should convert both dates to ISO', () => {
    expect(validarPeriodo({ de: '01/11/2026', ate: '30/11/2026' })).toEqual({
      ok: true,
      periodo: { dataInicio: '2026-11-01', dataFim: '2026-11-30' },
    });
  });

  it('should accept empty fields as no limit', () => {
    expect(validarPeriodo({ de: '', ate: '' })).toEqual({ ok: true, periodo: {} });
  });

  it('should accept the same day on both ends', () => {
    expect(validarPeriodo({ de: '01/11/2026', ate: '01/11/2026' })).toMatchObject({ ok: true });
  });

  it('should reject an end date before the start date', () => {
    expect(validarPeriodo({ de: '02/11/2026', ate: '01/11/2026' })).toEqual({
      ok: false,
      erros: { ate: 'fin.lancamentos.erroPeriodo' },
    });
  });

  it.each(['31/02/2026', '01/11', '01/01/0000'])(
    'should point out the invalid date "%s" on its field',
    (data) => {
      expect(validarPeriodo({ de: data, ate: '' })).toEqual({
        ok: false,
        erros: { de: 'fin.lancamentos.erroData' },
      });
    },
  );
});
