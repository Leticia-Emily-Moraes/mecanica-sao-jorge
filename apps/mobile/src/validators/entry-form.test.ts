import { type LancamentoValores, validarLancamento } from './entry-form';

const HOJE = '2026-11-20';
const VALIDO: LancamentoValores = {
  tipo: 'SAIDA',
  valor: '86,90',
  descricao: 'Conta fictícia',
  data: '20/11/2026',
};

describe('validarLancamento', () => {
  it('should accept a complete entry with comma in the value', () => {
    expect(validarLancamento(VALIDO, HOJE)).toEqual({});
  });

  it('should point every missing field when the form is empty', () => {
    expect(validarLancamento({ tipo: '', valor: '', descricao: '', data: '' }, HOJE)).toEqual({
      tipo: 'fin.manual.erroTipo',
      valor: 'fin.manual.erroValor',
      descricao: 'fin.manual.erroDescricao',
      data: 'fin.manual.erroData',
    });
  });

  it.each(['0', '-5', 'abc', '100000000'])('should refuse the value %s', (valor) => {
    expect(validarLancamento({ ...VALIDO, valor }, HOJE)).toEqual({
      valor: 'fin.manual.erroValor',
    });
  });

  it('should refuse a description with only spaces', () => {
    expect(validarLancamento({ ...VALIDO, descricao: '   ' }, HOJE)).toEqual({
      descricao: 'fin.manual.erroDescricao',
    });
  });

  it('should refuse a description longer than 255 characters', () => {
    expect(validarLancamento({ ...VALIDO, descricao: 'a'.repeat(256) }, HOJE)).toEqual({
      descricao: 'fin.manual.erroDescricaoLonga',
    });
  });

  it.each(['31/02/2026', '01/01/0000'])('should refuse the date %s', (data) => {
    expect(validarLancamento({ ...VALIDO, data }, HOJE)).toEqual({ data: 'fin.manual.erroData' });
  });

  it('should refuse a future date', () => {
    expect(validarLancamento({ ...VALIDO, data: '21/11/2026' }, HOJE)).toEqual({
      data: 'fin.manual.erroDataFutura',
    });
  });
});
