import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { FalhaDeConexaoError } from './api-errors';
import { atualizarPeca, criarPeca, listarPecas } from './parts-service';
import { atualizarServico, criarServico, listarServicos } from './service-catalog-service';
import { listarMovimentacoes, registrarMovimentacao } from './stock-movements-service';

const sinal = new AbortController().signal;
const SERVICO = {
  id: 1,
  nome: 'Alinhamento',
  valorPadraoMaoObra: 120,
  tempoEstimadoHoras: 1.5,
  ativo: true,
};
const PECA = {
  id: 2,
  nome: 'Filtro',
  codigo: 'FO-100',
  precoVenda: 25,
  quantidadeEstoque: 5,
  estoqueMinimo: 5,
  estoqueBaixo: true,
  custo: 18.5,
  ativo: true,
};
const MOVIMENTACAO = {
  id: 3,
  tipo: 'SAIDA',
  quantidade: -2,
  quantidadeAnterior: 5,
  quantidadePosterior: 3,
  motivo: 'Venda',
  criadoEm: '2026-12-22T17:01:57Z',
  usuario: { id: 1, nome: 'Pessoa Fictícia' },
};
const PAGINA_VAZIA = { itens: [], pagina: 0, tamanho: 20, totalItens: 0, totalPaginas: 0 };

describe('serviços de catálogo e estoque', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = mockFetch();
  });

  function chamada(): { url: string; metodo?: string; corpo: unknown } {
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    return {
      url: url.replace(/^.*\/api\/v1/, ''),
      metodo: init.method,
      corpo: init.body === undefined ? undefined : JSON.parse(String(init.body)),
    };
  }

  it('should encode the term when searching services', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA_VAZIA));

    await listarServicos({ q: ' óleo & ', page: 1 }, 't', sinal);

    expect(chamada().url).toBe('/servicos?q=%C3%B3leo%20%26&page=1&size=20');
  });

  it('should omit q when the parts term is blank', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PAGINA_VAZIA));

    await listarPecas({ q: '   ', page: 0 }, 't', sinal);

    expect(chamada().url).toBe('/pecas?page=0&size=20');
  });

  it('should send numbers when creating a service typed with comma', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, SERVICO));

    await criarServico(
      { nome: ' Alinhamento ', valorPadraoMaoObra: '1.234,50', tempoEstimadoHoras: '1,5' },
      't',
      sinal,
    );

    expect(chamada()).toEqual({
      url: '/servicos',
      metodo: 'POST',
      corpo: { nome: 'Alinhamento', valorPadraoMaoObra: 1234.5, tempoEstimadoHoras: 1.5 },
    });
  });

  it('should send the whole body with ativo when updating a service', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, SERVICO));

    await atualizarServico(
      1,
      { nome: 'A', valorPadraoMaoObra: '10', tempoEstimadoHoras: '1', ativo: false },
      't',
      sinal,
    );

    expect(chamada()).toEqual({
      url: '/servicos/1',
      metodo: 'PUT',
      corpo: { nome: 'A', valorPadraoMaoObra: 10, tempoEstimadoHoras: 1, ativo: false },
    });
  });

  it('should send only the four editable fields when updating a part', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, PECA));
    const comExtras = {
      nome: 'Filtro',
      custo: '20',
      precoVenda: '28',
      estoqueMinimo: '6',
      codigo: 'XX',
      quantidadeInicial: '999',
    };

    await atualizarPeca(2, comExtras, 't', sinal);

    expect(chamada().corpo).toEqual({
      nome: 'Filtro',
      custo: 20,
      precoVenda: 28,
      estoqueMinimo: 6,
    });
  });

  it('should trim text and send integers when creating a part', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, PECA));

    await criarPeca(
      {
        nome: ' Filtro ',
        codigo: ' FO-100 ',
        custo: '18,50',
        precoVenda: '25',
        quantidadeInicial: '0',
        estoqueMinimo: '5',
      },
      't',
      sinal,
    );

    expect(chamada().corpo).toEqual({
      nome: 'Filtro',
      codigo: 'FO-100',
      custo: 18.5,
      precoVenda: 25,
      quantidadeInicial: 0,
      estoqueMinimo: 5,
    });
  });

  it('should drop the user when reading the movement history', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(200, { ...PAGINA_VAZIA, itens: [MOVIMENTACAO], totalItens: 1 }),
    );

    const pagina = await listarMovimentacoes(2, 0, 't', sinal);

    expect(chamada().url).toBe('/pecas/2/movimentacoes?page=0&size=20');
    expect(pagina.itens[0]).not.toHaveProperty('usuario');
  });

  it('should trim the reason and drop the user when registering a movement', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, MOVIMENTACAO));

    const criada = await registrarMovimentacao(
      2,
      { tipo: 'SAIDA', quantidade: '2', motivo: ' Venda ' },
      't',
      sinal,
    );

    expect(chamada().corpo).toEqual({ tipo: 'SAIDA', quantidade: 2, motivo: 'Venda' });
    expect(criada).not.toHaveProperty('usuario');
  });

  it('should fail when the response is out of contract', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, { ...PAGINA_VAZIA, itens: [{ id: 1 }] }));

    await expect(listarPecas({ q: '', page: 0 }, 't', sinal)).rejects.toBeInstanceOf(
      FalhaDeConexaoError,
    );
  });
});
