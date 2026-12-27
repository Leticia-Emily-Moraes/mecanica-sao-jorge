import { fireEvent, render, screen } from '@testing-library/react-native';

import { PeriodFilter } from './period-filter';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('PeriodFilter', () => {
  it('should mask the typed date and report the field', () => {
    const onChange = jest.fn();
    render(
      <PeriodFilter
        valores={{ de: '', ate: '' }}
        erros={{}}
        onChange={onChange}
        onAplicar={jest.fn()}
      />,
    );

    fireEvent.changeText(screen.getByLabelText('De'), '01112026');

    expect(onChange).toHaveBeenCalledWith('de', '01/11/2026');
  });

  it('should show one error line and say it on both invalid fields', () => {
    render(
      <PeriodFilter
        valores={{ de: '99/99/9999', ate: '99/99/9999' }}
        erros={{ de: 'fin.lancamentos.erroData', ate: 'fin.lancamentos.erroData' }}
        onChange={jest.fn()}
        onAplicar={jest.fn()}
      />,
    );

    expect(screen.getAllByText(/Informe uma data válida/)).toHaveLength(1);
    expect(screen.getByLabelText(/^De, Informe uma data válida/)).toBeTruthy();
    expect(screen.getByLabelText(/^Até, Informe uma data válida/)).toBeTruthy();
  });

  it('should show the end date error under the fields', () => {
    render(
      <PeriodFilter
        valores={{ de: '10/11/2026', ate: '01/11/2026' }}
        erros={{ ate: 'fin.lancamentos.erroPeriodo' }}
        onChange={jest.fn()}
        onAplicar={jest.fn()}
      />,
    );

    expect(screen.getByText(/Data final não pode ser anterior à inicial/)).toBeTruthy();
  });

  it('should apply when the button is pressed', () => {
    const onAplicar = jest.fn();
    render(
      <PeriodFilter
        valores={{ de: '', ate: '' }}
        erros={{}}
        onChange={jest.fn()}
        onAplicar={onAplicar}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Aplicar período' }));

    expect(onAplicar).toHaveBeenCalledTimes(1);
  });
});
