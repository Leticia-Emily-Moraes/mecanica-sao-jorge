import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, FlatList, StyleSheet } from 'react-native';

import type { Garagem } from '@/hooks/use-garage';
import type { Vaga } from '@/services/garage-types';
import type { TestStyle } from '@/test-utils/flat-style';
import { color } from '@/theme/tokens';

import { GarageSection } from './garage-section';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

function vaga(numero: number, ocupada: boolean): Vaga {
  return {
    id: numero,
    numero,
    veiculo: ocupada ? { id: numero, modelo: 'Uno', placa: `AAA0A0${numero}` } : null,
    ocupadaDesde: ocupada ? '2026-12-25T10:00:00Z' : null,
  };
}

function garagem(parcial: Partial<Garagem>): Garagem {
  return {
    estado: { tipo: 'carregando' },
    falhaAoAtualizar: false,
    tentarNovamente: jest.fn(),
    atualizar: jest.fn(),
    alterarDados: jest.fn(),
    aplicarVaga: jest.fn(),
    ...parcial,
  };
}

function sucesso(vagas: ReadonlyArray<Vaga>): Garagem {
  return garagem({ estado: { tipo: 'sucesso', dados: vagas, atualizando: false } });
}

function renderSecao(valor: Garagem): void {
  render(
    <GarageSection garagem={valor} onPressVaga={jest.fn()} focusSlotId={null} triggerRef={null} />,
  );
}

describe('GarageSection', () => {
  let anunciar: jest.SpyInstance;

  beforeEach(() => {
    anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    anunciar.mockClear();
  });

  it('should show the total and the status coming from the slots', () => {
    renderSecao(sucesso([vaga(1, true), vaga(2, false), vaga(3, true)]));

    expect(screen.getByText('2 de 3 ocupadas')).toBeTruthy();
    expect(screen.getByLabelText('2 de 3 vagas ocupadas')).toBeTruthy();
    expect(
      screen
        .getAllByTestId('garage-occupancy-segment', { includeHiddenElements: true })
        .map((segmento) => StyleSheet.flatten(segmento.props.style as TestStyle).backgroundColor),
    ).toEqual([color.text.primary, color.border.default, color.text.primary]);
  });

  it('should hide the occupancy bar from the screen reader', () => {
    renderSecao(sucesso([vaga(1, true)]));

    expect(screen.queryByTestId('garage-occupancy-bar')).toBeNull();
    expect(
      screen.getByTestId('garage-occupancy-bar', { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  it('should not assume three slots', () => {
    renderSecao(sucesso([vaga(1, false), vaga(2, false), vaga(3, false), vaga(4, true)]));

    expect(screen.getByText('1 de 4 ocupadas')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(4);
  });

  it('should offer no occupy action when the garage is full', () => {
    renderSecao(sucesso([vaga(1, true), vaga(2, true), vaga(3, true)]));

    expect(screen.getByText('3 de 3 ocupadas')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Ocupar/ })).toBeNull();
  });

  it('should show title and skeletons, without indicator, while loading', () => {
    renderSecao(garagem({}));

    expect(screen.getByRole('header', { name: 'Garagem' })).toBeTruthy();
    expect(screen.getAllByTestId('garage-skeleton')).toHaveLength(3);
    expect(screen.queryByText(/ocupadas/)).toBeNull();
    expect(anunciar).toHaveBeenCalledWith('Carregando vagas…');
  });

  it.each([{ tipo: 'erroConexao' }, { tipo: 'naoEncontrado' }] as const)(
    'should announce the load error and retry on $tipo',
    (estado) => {
      const tentarNovamente = jest.fn();
      renderSecao(garagem({ estado, tentarNovamente }));

      fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente, carregar as vagas' }));

      expect(tentarNovamente).toHaveBeenCalledTimes(1);
      expect(anunciar).toHaveBeenCalledWith(
        'Não foi possível carregar as vagas. Verifique a internet da oficina e tente de novo.',
      );
    },
  );

  it('should not show the pull spinner when the reload was not pulled', () => {
    renderSecao(
      garagem({ estado: { tipo: 'sucesso', dados: [vaga(1, true)], atualizando: true } }),
    );

    expect(screen.UNSAFE_getByType(FlatList).props.refreshing).toBe(false);
  });

  it('should show the pull spinner only while the pulled reload runs', () => {
    const atualizar = jest.fn();
    const com = (atualizando: boolean): ReactElement => (
      <GarageSection
        garagem={garagem({
          estado: { tipo: 'sucesso', dados: [vaga(1, true)], atualizando },
          atualizar,
        })}
        onPressVaga={jest.fn()}
        focusSlotId={null}
        triggerRef={null}
      />
    );
    const girando = (): unknown => screen.UNSAFE_getByType(FlatList).props.refreshing;
    render(com(false));

    act(() => screen.UNSAFE_getByType(FlatList).props.onRefresh());
    screen.rerender(com(true));
    expect(atualizar).toHaveBeenCalledTimes(1);
    expect(girando()).toBe(true);

    screen.rerender(com(false));
    screen.rerender(com(true));
    expect(girando()).toBe(false);
  });

  it('should keep the cards and warn when the refresh fails', () => {
    renderSecao({ ...sucesso([vaga(1, true)]), falhaAoAtualizar: true });

    expect(screen.getByText('Não foi possível atualizar as vagas.')).toBeTruthy();
    expect(screen.getByText('Uno · AAA0A01')).toBeTruthy();
  });
});
