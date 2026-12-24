import {
  lerPecaSelecionada,
  lerServicoSelecionado,
  selecionarServico,
} from './selected-catalog-item';

const SERVICO = {
  id: 7,
  nome: 'Alinhamento QA',
  valorPadraoMaoObra: 1234.5,
  tempoEstimadoHoras: 1.5,
  ativo: true,
};

describe('selected-catalog-item', () => {
  it('should return the selected service only when the id matches', () => {
    selecionarServico(SERVICO);

    expect(lerServicoSelecionado(7)).toBe(SERVICO);
    expect(lerServicoSelecionado(8)).toBeNull();
    expect(lerServicoSelecionado(null)).toBeNull();
  });

  it('should return null when no part was selected', () => {
    expect(lerPecaSelecionada(1)).toBeNull();
  });
});
