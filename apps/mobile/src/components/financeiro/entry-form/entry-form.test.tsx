import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { fakeResponse, mockFetch } from '@/test-utils/fake-response';
import { renderWithSafeArea } from '@/test-utils/render-with-safe-area';

import { EntryForm } from './entry-form';

const mockAuth = { tokenAtual: 'token-de-teste', tratarSessaoExpirada: jest.fn() };

jest.mock('@/hooks/use-auth', () => ({ useAuth: () => mockAuth }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn() }),
  useNavigation: () => ({ addListener: () => () => {}, dispatch: jest.fn() }),
}));

const onSair = jest.fn();
const onRegistrado = jest.fn();
let fetchMock: jest.Mock;
let anuncio: jest.SpyInstance;

beforeEach(() => {
  fetchMock = mockFetch();
  anuncio = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  anuncio.mockClear();
  onSair.mockClear();
  onRegistrado.mockClear();
});

function renderizar(): void {
  renderWithSafeArea(<EntryForm onSair={onSair} onRegistrado={onRegistrado} />);
}

function preencher(): void {
  fireEvent.press(screen.getByRole('radio', { name: 'Saída' }));
  fireEvent.changeText(screen.getByLabelText(/^Valor/), '86,90');
  fireEvent.changeText(screen.getByLabelText(/^Descrição/), 'Conta fictícia');
  fireEvent.changeText(screen.getByLabelText(/^Data/), '05112026');
}

function salvar(): void {
  fireEvent.press(screen.getByRole('button', { name: 'Salvar lançamento' }));
}

describe('EntryForm', () => {
  it('should start with no type chosen', () => {
    renderizar();

    expect(screen.getByRole('radio', { name: 'Entrada', checked: false })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Saída', checked: false })).toBeTruthy();
  });

  it('should show and announce each field error when sent empty', () => {
    renderizar();

    salvar();

    expect(screen.getByText('Escolha entrada ou saída.')).toBeTruthy();
    expect(screen.getByText('Informe um valor válido.')).toBeTruthy();
    expect(screen.getByText('Informe a descrição.')).toBeTruthy();
    expect(screen.getByText('Informe uma data válida.')).toBeTruthy();
    expect(anuncio).toHaveBeenCalledWith('Escolha entrada ou saída.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should notify the owner when the entry is saved', async () => {
    fetchMock.mockResolvedValue(fakeResponse(201, { id: 9 }));
    renderizar();

    preencher();
    salvar();

    await waitFor(() => expect(onRegistrado).toHaveBeenCalledTimes(1));
  });

  it('should disable the actions while saving', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));
    renderizar();

    preencher();
    salvar();

    expect(screen.getByRole('button', { name: 'Salvando…', disabled: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cancelar', disabled: true })).toBeTruthy();
  });

  it('should keep the data and offer a retry when the connection fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('sem rede'));
    renderizar();

    preencher();
    salvar();

    expect(await screen.findByText(/Seus dados foram mantidos/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
    expect(screen.getByDisplayValue('Conta fictícia')).toBeTruthy();
    expect(onRegistrado).not.toHaveBeenCalled();
  });

  it('should offer only the way back when an earlier attempt already saved the entry', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(422, { codigo: 'CHAVE_IDEMPOTENCIA_REUTILIZADA', mensagem: 'x', erros: [] }),
    );
    renderizar();

    preencher();
    salvar();

    expect(await screen.findByText(/Nada foi gravado de novo/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Salvar lançamento' })).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: 'Voltar para a lista' }));
    expect(onSair).toHaveBeenCalledTimes(1);
  });

  it('should leave without sending when cancelled', () => {
    renderizar();

    fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onSair).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should show the failure banner above the type when saving fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('sem rede'));
    renderizar();

    preencher();
    salvar();
    await screen.findByText(/Seus dados foram mantidos/);

    const arvore = JSON.stringify(screen.toJSON());
    expect(arvore.indexOf('Seus dados foram mantidos')).toBeLessThan(arvore.indexOf('"Tipo"'));
  });

  it('should keep the description on a single line', () => {
    renderizar();

    expect(screen.getByLabelText(/^Descrição/).props.multiline).toBe(false);
  });

  it('should show the currency prefix once there is a value', () => {
    renderizar();
    expect(screen.queryByText('R$')).toBeNull();

    fireEvent.changeText(screen.getByLabelText(/^Valor/), '10');

    expect(screen.getByText('R$')).toBeTruthy();
  });
});
