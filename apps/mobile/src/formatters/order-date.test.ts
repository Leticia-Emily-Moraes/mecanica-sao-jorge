import {
  diaDigitadoParaIso,
  formatarDia,
  hojeNaOficina,
  mascararDia,
  formatarDiaPorExtenso,
} from './order-date';

describe('formatarDia', () => {
  it('should keep the same day when formatting an ISO date', () => {
    expect(formatarDia('2026-11-11')).toBe('11/11/2026');
  });
});

describe('mascararDia', () => {
  it.each([
    ['1', '1'],
    ['1111', '11/11'],
    ['11112026', '11/11/2026'],
    ['11/11/2026999', '11/11/2026'],
    ['ab', ''],
  ])('should turn %p into %p', (digitado, esperado) => {
    expect(mascararDia(digitado)).toBe(esperado);
  });
});

describe('diaDigitadoParaIso', () => {
  it('should convert a real day to ISO', () => {
    expect(diaDigitadoParaIso('29/02/2028')).toBe('2028-02-29');
  });

  it.each(['31/02/2026', '29/02/2027', '00/01/2026', '01/13/2026', '1/1/2026', ''])(
    'should return null when the day is %p',
    (texto) => {
      expect(diaDigitadoParaIso(texto)).toBeNull();
    },
  );
});

describe('hojeNaOficina', () => {
  it('should still be the previous day in Sao Paulo when it is already tomorrow in UTC', () => {
    expect(hojeNaOficina(new Date('2026-12-25T02:00:00Z'))).toBe('2026-12-24');
  });
});

describe('formatarDiaPorExtenso', () => {
  it('should keep the day of a date without time when spoken in full', () => {
    expect(formatarDiaPorExtenso('2026-11-05')).toBe('5 de novembro de 2026');
  });
});
