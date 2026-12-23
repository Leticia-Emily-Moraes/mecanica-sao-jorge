import { escreverDecimal, lerDecimal, lerInteiro } from '@/formatters/decimal-input';

import { validarMovimentacao, validarPeca, validarServico } from './catalog-forms';

describe('decimal-input', () => {
  it.each([
    ['60', 60],
    ['60,5', 60.5],
    ['60.50', 60.5],
    ['1.234,50', 1234.5],
    ['1.234', 1234],
  ])('should read %s when typed in pt-BR', (texto, esperado) => {
    expect(lerDecimal(texto)).toBe(esperado);
  });

  it.each(['', '-1', '1,234', '1e3', 'Infinity', '0x10', '1,2,3', 'R$ 5'])(
    'should reject %p when it is not a two-decimal number',
    (texto) => {
      expect(lerDecimal(texto)).toBeNull();
    },
  );

  it.each(['', '1,5', '-1', '2147483648'])('should reject %p when reading an integer', (texto) => {
    expect(lerInteiro(texto)).toBeNull();
  });

  it('should write the comma when filling a field from the API', () => {
    expect(escreverDecimal(1.5)).toBe('1,5');
    expect(escreverDecimal(null)).toBe('');
  });
});

describe('validarServico', () => {
  const valido = { nome: 'Alinhamento', valorPadraoMaoObra: '120', tempoEstimadoHoras: '1,5' };

  it('should accept when every field is inside the limits', () => {
    expect(validarServico(valido)).toEqual({});
  });

  it('should point every field when empty or zero', () => {
    expect(validarServico({ nome: '  ', valorPadraoMaoObra: '0', tempoEstimadoHoras: '' })).toEqual(
      {
        nome: 'servico.form.nome.obrigatorio',
        valorPadraoMaoObra: 'servico.form.valorPadraoMaoObra.invalido',
        tempoEstimadoHoras: 'servico.form.tempoEstimadoHoras.invalido',
      },
    );
  });

  it('should refuse when above the API limits', () => {
    const erros = validarServico({
      nome: 'a'.repeat(101),
      valorPadraoMaoObra: '100000000',
      tempoEstimadoHoras: '1000',
    });

    expect(erros.nome).toBe('servico.form.nome.tamanho');
    expect(Object.keys(erros)).toHaveLength(3);
  });
});

describe('validarPeca', () => {
  it('should point every field when empty', () => {
    const vazia = {
      nome: '',
      codigo: '',
      custo: '',
      precoVenda: '',
      quantidadeInicial: '',
      estoqueMinimo: '',
    };

    expect(Object.keys(validarPeca(vazia)).sort()).toEqual(Object.keys(vazia).sort());
  });

  it('should accept zero stock and zero minimum', () => {
    expect(
      validarPeca({
        nome: 'Filtro',
        codigo: 'FO-100',
        custo: '1',
        precoVenda: '2',
        quantidadeInicial: '0',
        estoqueMinimo: '0',
      }),
    ).toEqual({});
  });
});

describe('validarMovimentacao', () => {
  it('should accept zero when the type is AJUSTE', () => {
    expect(validarMovimentacao({ tipo: 'AJUSTE', quantidade: '0', motivo: 'Contagem' })).toEqual(
      {},
    );
  });

  it.each(['ENTRADA', 'SAIDA'] as const)('should refuse zero when the type is %s', (tipo) => {
    expect(validarMovimentacao({ tipo, quantidade: '0', motivo: 'x' })).toEqual({
      quantidade: 'movimentacao.form.quantidade.invalida',
    });
  });

  it('should require the reason when it has only spaces', () => {
    expect(validarMovimentacao({ tipo: 'ENTRADA', quantidade: '1', motivo: '   ' })).toEqual({
      motivo: 'movimentacao.form.motivo.obrigatorio',
    });
  });

  it('should limit the reason when above 255 characters', () => {
    const motivo = 'a'.repeat(256);

    expect(validarMovimentacao({ tipo: 'ENTRADA', quantidade: '1', motivo }).motivo).toBe(
      'movimentacao.form.motivo.tamanho',
    );
  });
});
