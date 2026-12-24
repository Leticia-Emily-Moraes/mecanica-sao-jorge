/**
 * QA da F55 (CRIVO): contrato entre os serviços do app e a API REAL nas recusas
 * que as telas da OS tratam. Mock só na borda (`config/env`).
 *
 * Só roda com `QA_F55_API` (com `/api/v1`), `QA_F55_EMAIL` e `QA_F55_SENHA` no
 * ambiente, contra banco descartável. Dados fictícios.
 */
import {
  ErroDeValidacaoError,
  RecursoNaoEncontradoError,
  RegraDeNegocioError,
} from '@/services/api-errors';
import { chamarApi } from '@/services/api-request';
import { autenticar } from '@/services/auth-service';
import { SessaoExpiradaError } from '@/services/http-client';
import { obterOrdem } from '@/services/order-detail-service';
import { aplicarDesconto } from '@/services/order-discount-service';
import { adicionarItem, removerItem } from '@/services/order-items-service';
import { alterarStatus, listarTransicoes } from '@/services/order-status-service';

const mockApi = process.env.QA_F55_API ?? '';
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockApi }));

const descrever = mockApi === '' ? describe.skip : describe;
const sinal = new AbortController().signal;

function cpfFicticio(): string {
  const digitos = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  for (let i = 0; i < 2; i += 1) {
    const soma = digitos.reduce(
      (total, d, posicao) => total + d * (digitos.length + 1 - posicao),
      0,
    );
    digitos.push(((soma * 10) % 11) % 10);
  }
  return digitos.join('');
}

const sufixo = String(Date.now()).slice(-4);

descrever('contrato da OS com a API real', () => {
  let token = '';
  let clienteId = 0;
  let veiculoId = 0;
  let servicoId = 0;
  let pecaId = 0;

  async function criar(caminho: string, corpo: unknown): Promise<number> {
    const criado = await chamarApi({
      caminho,
      metodo: 'POST',
      corpo,
      token,
      signal: sinal,
      guarda: (valor): valor is { id: number } =>
        typeof (valor as { id?: unknown } | undefined)?.id === 'number',
    });
    return criado.id;
  }

  /** OS nova com um serviço de R$ 350 e uma peça de R$ 150. */
  async function novaOs(): Promise<number> {
    const id = await criar('/ordens-servico', {
      clienteId,
      veiculoId,
      descricaoProblema: 'Problema ficticio de contrato',
      previsaoEntrega: '2099-01-15',
    });
    await adicionarItem(
      id,
      { tipo: 'servico', catalogoId: servicoId, quantidade: 1 },
      token,
      sinal,
    );
    await adicionarItem(id, { tipo: 'peca', catalogoId: pecaId, quantidade: 1 }, token, sinal);
    return id;
  }

  const obter = (id: number) => obterOrdem(id, token, sinal);

  beforeAll(async () => {
    token = (await autenticar(process.env.QA_F55_EMAIL ?? '', process.env.QA_F55_SENHA ?? ''))
      .token;
    clienteId = await criar('/clientes', {
      nome: 'Cliente Ficticio Contrato',
      cpf: cpfFicticio(),
      telefone: '11900000000',
    });
    veiculoId = await criar(`/clientes/${clienteId}/veiculos`, {
      placa: `CTR${sufixo}`,
      marca: 'Marca QA',
      modelo: 'Modelo QA',
      ano: 2020,
    });
    servicoId = await criar('/servicos', {
      nome: `Servico contrato ${sufixo}`,
      valorPadraoMaoObra: 350,
      tempoEstimadoHoras: 1,
    });
    pecaId = await criar('/pecas', {
      nome: `Peca contrato ${sufixo}`,
      codigo: `CTR-${sufixo}`,
      custo: 80,
      precoVenda: 150,
      quantidadeInicial: 50,
      estoqueMinimo: 1,
    });
  });

  it('should return the frozen items and totals when the order is read', async () => {
    const id = await novaOs();

    const ordem = await obter(id);

    expect(ordem).toMatchObject({
      status: 'ABERTA',
      subtotalServicos: 350,
      subtotalPecas: 150,
      desconto: 0,
      valorTotal: 500,
    });
  });

  it('should return total 450 when a discount of 50 is saved on 500', async () => {
    const id = await novaOs();

    await aplicarDesconto(id, 50, token, sinal);

    expect(await obter(id)).toMatchObject({ desconto: 50, valorTotal: 450 });
  });

  it('should refuse with OS_DESCONTO_MAIOR_QUE_ITENS when the discount is 600 on 500', async () => {
    const id = await novaOs();

    const recusa = aplicarDesconto(id, 600, token, sinal);

    await expect(recusa).rejects.toBeInstanceOf(RegraDeNegocioError);
    await expect(recusa).rejects.toMatchObject({ codigo: 'OS_DESCONTO_MAIOR_QUE_ITENS' });
    expect(await obter(id)).toMatchObject({ desconto: 0, valorTotal: 500 });
  });

  it('should refuse with ESTOQUE_INSUFICIENTE when the part quantity exceeds the stock', async () => {
    const id = await novaOs();

    const recusa = adicionarItem(
      id,
      { tipo: 'peca', catalogoId: pecaId, quantidade: 999 },
      token,
      sinal,
    );

    await expect(recusa).rejects.toMatchObject({ codigo: 'ESTOQUE_INSUFICIENTE' });
    expect((await obter(id)).itensPecas).toHaveLength(1);
  });

  it('should refuse with OS_DESCONTO_IMPEDE_REMOCAO when the discount would exceed the items', async () => {
    const id = await novaOs();
    await aplicarDesconto(id, 400, token, sinal);
    const [servico] = (await obter(id)).itensServico;

    const recusa = removerItem(id, { tipo: 'servico', id: servico!.id }, token, sinal);

    await expect(recusa).rejects.toMatchObject({ codigo: 'OS_DESCONTO_IMPEDE_REMOCAO' });
  });

  it('should refuse with OS_TRANSICAO_INVALIDA when the status jumps from ABERTA', async () => {
    const id = await novaOs();

    const recusa = alterarStatus(id, 'ENTREGUE', token, sinal);

    await expect(recusa).rejects.toMatchObject({ codigo: 'OS_TRANSICAO_INVALIDA' });
    expect((await obter(id)).status).toBe('ABERTA');
  });

  it('should offer no transition and refuse edits when the order is cancelled', async () => {
    const id = await novaOs();
    await alterarStatus(id, 'CANCELADA', token, sinal);

    const recusa = aplicarDesconto(id, 10, token, sinal);

    await expect(recusa).rejects.toBeInstanceOf(ErroDeValidacaoError);
    await expect(recusa).rejects.toMatchObject({ codigo: 'OS_STATUS_NAO_EDITAVEL' });
    expect(await listarTransicoes(id, token, sinal)).toEqual([]);
  });

  it('should answer not found when the order does not exist', async () => {
    await expect(obter(999999999)).rejects.toBeInstanceOf(RecursoNaoEncontradoError);
  });

  it.each([
    ['read', (id: number, t: string) => obterOrdem(id, t, sinal)],
    ['status', (id: number, t: string) => alterarStatus(id, 'EM_ANALISE', t, sinal)],
    [
      'add item',
      (id: number, t: string) =>
        adicionarItem(id, { tipo: 'servico', catalogoId: servicoId, quantidade: 1 }, t, sinal),
    ],
    ['remove item', (id: number, t: string) => removerItem(id, { tipo: 'peca', id: 1 }, t, sinal)],
    ['discount', (id: number, t: string) => aplicarDesconto(id, 1, t, sinal)],
  ])('should expire the session when %s uses an invalid token', async (_acao, chamar) => {
    await expect(chamar(1, 'token-invalido')).rejects.toBeInstanceOf(SessaoExpiradaError);
  });
});
