import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/use-auth';
import type { OrdemDetalhe } from '@/services/order-detail-types';
import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';
import { spyConsole } from '@/test-utils/spy-console';

import { OrderDetailEditor } from './order-detail-editor';

jest.mock('@/hooks/use-auth');
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

const ORDEM: OrdemDetalhe = {
  id: 207,
  status: 'EM_ANDAMENTO',
  dataAbertura: '2026-12-20T13:00:00Z',
  previsaoEntrega: '2026-12-28',
  descricaoProblema: 'Ruido ficticio na suspensao',
  cliente: { id: 1, nome: 'Cliente Ficticio' },
  veiculo: { id: 2, placa: 'ABC1D23', marca: 'VW', modelo: 'Gol' },
  itensServico: [
    { id: 11, servicoId: 3, nome: 'Alinhamento', valorCobrado: 120, quantidade: 1, subtotal: 120 },
  ],
  itensPecas: [],
  subtotalServicos: 120,
  subtotalPecas: 0,
  desconto: 0,
  valorTotal: 120,
};

const com = (parte: Partial<OrdemDetalhe>): OrdemDetalhe => ({ ...ORDEM, ...parte });

/** A OS depois de o serviço 5 entrar. */
const COM_FREIOS = com({
  itensServico: [
    ...ORDEM.itensServico,
    { id: 12, servicoId: 5, nome: 'Freios', valorCobrado: 90, quantidade: 1, subtotal: 90 },
  ],
  valorTotal: 210,
});

const pagina = (itens: readonly unknown[]): unknown => ({
  itens,
  pagina: 0,
  tamanho: 20,
  totalItens: itens.length,
  totalPaginas: 1,
});

const SERVICOS = pagina([
  { id: 5, nome: 'Freios', valorPadraoMaoObra: 90, tempoEstimadoHoras: 1, ativo: true },
]);
const PECAS = pagina([
  {
    id: 8,
    nome: 'Pastilha',
    codigo: 'PA-1',
    precoVenda: 85.1,
    quantidadeEstoque: 9,
    estoqueMinimo: 1,
    estoqueBaixo: false,
    custo: 40,
    ativo: true,
  },
]);

const semRede = (): Promise<Response> => Promise.reject(new TypeError('Network request failed'));
const resposta = (corpo?: unknown, status = 200): Promise<Response> =>
  Promise.resolve(fakeResponse(status, corpo));

describe('OrderDetailEditor', () => {
  let fetchMock: jest.Mock;
  let gravar: () => Promise<Response>;
  let reler: () => Promise<Response>;
  const onRecarregar = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada: jest.fn(async () => undefined),
    } as unknown as ReturnType<typeof useAuth>);
    gravar = () => resposta(COM_FREIOS, 201);
    reler = () => resposta(ORDEM);
    fetchMock = mockFetch();
    fetchMock.mockImplementation((url: string, init: RequestInit) => {
      if (init.method !== 'GET') {
        return gravar();
      }
      if (url.includes('/servicos')) {
        return resposta(SERVICOS);
      }
      return url.includes('/pecas') ? resposta(PECAS) : reler();
    });
  });

  function renderizar(ordem: OrdemDetalhe = ORDEM): ReturnType<typeof renderWithSafeArea> {
    return renderWithSafeArea(
      <OrderDetailEditor ordem={ordem} falhaAoAtualizar={false} onRecarregar={onRecarregar} />,
    );
  }

  const gravacoes = (): readonly { url: string; metodo: string; corpo: unknown }[] =>
    (fetchMock.mock.calls as [string, RequestInit][])
      .filter(([, init]) => init.method !== 'GET')
      .map(([url, init]) => ({
        url: url.replace(/^.*\/api\/v1/, ''),
        metodo: String(init.method),
        corpo: init.body === undefined ? undefined : JSON.parse(String(init.body)),
      }));

  const botao = (name: string | RegExp) => screen.getByRole('button', { name });
  const tocar = async (name: string | RegExp): Promise<void> => {
    await act(async () => {
      fireEvent.press(botao(name));
    });
  };
  const quantidade = () => screen.getByLabelText(/^Quantidade \*/);

  async function escolher(tipo: 'serviço' | 'peça', opcao: RegExp): Promise<void> {
    await tocar(`Adicionar ${tipo}`);
    await tocar(tipo === 'serviço' ? /^Serviço \*/ : /^Peça \*/);
    fireEvent.press(await screen.findByRole('radio', { name: opcao }));
  }

  it('should add the chosen service with the quantity and reload the order', async () => {
    renderizar();
    await escolher('serviço', /^Freios · R\$\s90,00$/);
    expect(screen.getByText(/^Valor congelado nesta OS: R\$\s90,00/)).toBeTruthy();

    await tocar('Adicionar à OS');

    expect(gravacoes()).toEqual([
      {
        url: '/ordens-servico/207/itens-servico',
        metodo: 'POST',
        corpo: { servicoId: 5, quantidade: 1 },
      },
    ]);
    expect(screen.getByText('Item adicionado à OS.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar à OS' })).toBeNull();
    expect(onRecarregar).toHaveBeenCalledTimes(1);
  });

  it('should preview quantity times price in cents and send the part', async () => {
    renderizar();
    await escolher('peça', /^Pastilha · R\$\s85,10$/);
    fireEvent.changeText(quantidade(), '3');

    expect(screen.getByText(/3 × R\$\s85,10 = R\$\s255,30/)).toBeTruthy();
    await tocar('Adicionar à OS');

    expect(gravacoes()[0]).toEqual({
      url: '/ordens-servico/207/itens-pecas',
      metodo: 'POST',
      corpo: { pecaId: 8, quantidade: 3 },
    });
  });

  it.each(['', '0', '-1', '1,5'])(
    'should show the field error and call nothing when the quantity is "%s"',
    async (texto) => {
      renderizar();
      await escolher('serviço', /^Freios/);
      fireEvent.changeText(quantidade(), texto);

      await tocar('Adicionar à OS');

      expect(screen.getByText('Informe um número inteiro maior que zero.')).toBeTruthy();
      expect(gravacoes()).toEqual([]);
    },
  );

  it('should ask for the service when none was chosen', async () => {
    renderizar();
    await tocar('Adicionar serviço');

    await tocar('Adicionar à OS');

    expect(screen.getByText('Escolha o serviço.')).toBeTruthy();
    expect(gravacoes()).toEqual([]);
  });

  it.each([
    ['quantidade', 'Informe um número inteiro maior que zero.'],
    ['servicoId', 'Não foi possível adicionar o serviço. Nada mudou na OS.'],
  ])('should explain a 400 according to the field "%s"', async (campo, mensagem) => {
    gravar = () => resposta({ codigo: 'VALIDACAO_CAMPO', erros: [{ campo, chave: null }] }, 400);
    renderizar();
    await escolher('serviço', /^Freios/);

    await tocar('Adicionar à OS');

    expect(screen.getByText(mensagem)).toBeTruthy();
  });

  it('should drop the session when adding an item receives 401', async () => {
    const tratarSessaoExpirada = jest.fn(async () => undefined);
    jest.mocked(useAuth).mockReturnValue({
      tokenAtual: 'token-de-teste',
      tratarSessaoExpirada,
    } as unknown as ReturnType<typeof useAuth>);
    gravar = () => resposta({}, 401);
    renderizar();
    await escolher('serviço', /^Freios/);

    await tocar('Adicionar à OS');

    expect(tratarSessaoExpirada).toHaveBeenCalled();
  });

  it('should write no personal data or token to the log when adding fails', async () => {
    const lerLog = spyConsole();
    gravar = semRede;
    renderizar();
    await escolher('serviço', /^Freios/);

    await tocar('Adicionar à OS');

    expect(lerLog()).not.toMatch(
      new RegExp([ORDEM.cliente.nome, ORDEM.veiculo.placa, 'token-de-teste'].join('|')),
    );
  });

  it('should clear the previous error while sending again', async () => {
    gravar = semRede;
    renderizar();
    await escolher('serviço', /^Freios/);
    await tocar('Adicionar à OS');
    const antes = screen.queryAllByRole('alert').length;
    gravar = () => new Promise(() => undefined);

    await tocar('Tentar novamente');

    expect(screen.getByText('Adicionando…')).toBeTruthy();
    // Sobra só o que já estava na tela (o aviso de parcelas): a faixa de erro saiu.
    expect(screen.queryAllByRole('alert')).toHaveLength(antes - 1);
  });

  it('should show why the item was refused and keep what was typed', async () => {
    gravar = () => resposta({ codigo: 'ESTOQUE_INSUFICIENTE', mensagem: 'Estoque' }, 422);
    renderizar();
    await escolher('peça', /^Pastilha/);
    fireEvent.changeText(quantidade(), '50');

    await tocar('Adicionar à OS');

    expect(screen.getByText('Estoque insuficiente para esta quantidade.')).toBeTruthy();
    expect(quantidade().props.value).toBe('50');
    expect(botao('Adicionar à OS')).toBeTruthy();
  });

  it('should close the form and explain when the order is no longer editable', async () => {
    gravar = () => resposta({ codigo: 'OS_STATUS_NAO_EDITAVEL', mensagem: 'x', erros: [] }, 409);
    renderizar();
    await escolher('serviço', /^Freios/);

    await tocar('Adicionar à OS');

    expect(screen.queryByRole('button', { name: 'Adicionar à OS' })).toBeNull();
    expect(screen.getByText(/^O status da OS mudou/)).toBeTruthy();
    expect(onRecarregar).toHaveBeenCalled();
  });

  it('should send only one request when confirm is pressed twice', async () => {
    gravar = () => new Promise(() => undefined);
    renderizar();
    await escolher('serviço', /^Freios/);
    const confirmar = botao('Adicionar à OS');

    await act(async () => {
      fireEvent.press(confirmar);
      fireEvent.press(confirmar);
    });

    expect(gravacoes()).toHaveLength(1);
    expect(screen.getByText('Adicionando…')).toBeTruthy();
  });

  it('should say nothing changed when the request fails and the item is not there', async () => {
    gravar = semRede;
    renderizar();
    await escolher('serviço', /^Freios/);

    await tocar('Adicionar à OS');

    expect(
      screen.getByText('Não foi possível adicionar o serviço. Nada mudou na OS.'),
    ).toBeTruthy();
    expect(botao('Tentar novamente')).toBeTruthy();
  });

  it('should treat a lost response as success when the item is already there', async () => {
    gravar = semRede;
    reler = () => resposta(COM_FREIOS);
    renderizar();
    await escolher('serviço', /^Freios/);

    await tocar('Adicionar à OS');

    expect(screen.getByText('Item adicionado à OS.')).toBeTruthy();
  });

  it('should reread before sending again when nothing could be confirmed', async () => {
    gravar = semRede;
    reler = semRede;
    renderizar();
    await escolher('serviço', /^Freios/);
    await tocar('Adicionar à OS');
    expect(screen.getByText(/^Não foi possível confirmar/)).toBeTruthy();
    reler = () => resposta(COM_FREIOS);

    await tocar('Tentar novamente');

    expect(gravacoes()).toHaveLength(1);
    expect(screen.getByText('Item adicionado à OS.')).toBeTruthy();
  });

  it('should preview the new total and call nothing when the person keeps the item', async () => {
    renderizar();

    await tocar('Remover Alinhamento');
    expect(
      screen.getByText(/sai da OS\. O total passa de R\$\s120,00 para R\$\s0,00\./),
    ).toBeTruthy();
    await tocar('Manter item');

    expect(screen.queryByText('Remover item?')).toBeNull();
    expect(gravacoes()).toEqual([]);
  });

  it('should leave the total out of the question when the discount would exceed the items', async () => {
    renderizar(com({ desconto: 50, valorTotal: 70 }));

    await tocar('Remover Alinhamento');

    expect(screen.getByText(/sai da OS\.$/)).toBeTruthy();
  });

  it('should remove the item after confirmation and reload the order', async () => {
    gravar = () => resposta(undefined, 204);
    renderizar();
    await tocar('Remover Alinhamento');

    await tocar('Remover item');

    expect(gravacoes()).toEqual([
      { url: '/ordens-servico/207/itens-servico/11', metodo: 'DELETE', corpo: undefined },
    ]);
    expect(screen.getByText('Item removido da OS.')).toBeTruthy();
    expect(onRecarregar).toHaveBeenCalled();
  });

  it('should treat an item that is already gone as removed', async () => {
    gravar = () => resposta({ codigo: 'OS_ITEM_NAO_ENCONTRADO', mensagem: 'x' }, 404);
    renderizar();
    await tocar('Remover Alinhamento');

    await tocar('Remover item');

    expect(screen.getByText('Item removido da OS.')).toBeTruthy();
  });

  it('should say the order did not change when the removal fails', async () => {
    gravar = semRede;
    renderizar();
    await tocar('Remover Alinhamento');

    await tocar('Remover item');

    expect(screen.getByText(/^Não foi possível remover o item/)).toBeTruthy();
    expect(screen.getByText('Alinhamento')).toBeTruthy();
  });

  it.each(['FINALIZADA', 'ENTREGUE', 'CANCELADA'] as const)(
    'should offer no item action when the order is %s',
    (status) => {
      renderizar(com({ status }));

      expect(screen.queryByRole('button', { name: /Adicionar|Remover/ })).toBeNull();
    },
  );

  it('should offer to edit the discount when the order is editable and has items', () => {
    const onEditarDesconto = jest.fn();
    renderWithSafeArea(
      <OrderDetailEditor
        ordem={ORDEM}
        falhaAoAtualizar={false}
        onRecarregar={onRecarregar}
        onEditarDesconto={onEditarDesconto}
      />,
    );

    fireEvent.press(botao('Editar desconto'));

    expect(onEditarDesconto).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['finished', com({ status: 'FINALIZADA' })],
    ['empty', com({ itensServico: [] })],
  ])('should not offer to edit the discount when the order is %s', (_caso, ordem) => {
    renderWithSafeArea(
      <OrderDetailEditor
        ordem={ordem}
        falhaAoAtualizar={false}
        onRecarregar={onRecarregar}
        onEditarDesconto={jest.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Editar desconto' })).toBeNull();
  });

  it('should announce the total only after it changes', () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    const metricas = {
      frame: { x: 0, y: 0, width: 360, height: 740 },
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    };
    const editor = (ordem: OrdemDetalhe) => (
      <SafeAreaProvider initialMetrics={metricas}>
        <OrderDetailEditor ordem={ordem} falhaAoAtualizar={false} onRecarregar={onRecarregar} />
      </SafeAreaProvider>
    );
    const tela = render(editor(ORDEM));
    expect(anunciar).not.toHaveBeenCalled();

    tela.rerender(editor(COM_FREIOS));

    expect(anunciar).toHaveBeenCalledWith(expect.stringMatching(/^Total atualizado: R\$\s210,00$/));
  });
});
