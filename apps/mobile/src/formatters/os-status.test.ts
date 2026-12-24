import { STATUS_OS } from '@/services/orders-types';

import { formatarStatusDaOs, tomDoStatusDaOs } from './os-status';

describe('formatarStatusDaOs', () => {
  it.each([
    ['ABERTA', 'ABERTA'],
    ['EM_ANALISE', 'EM ANÁLISE'],
    ['AGUARDANDO_PECA', 'AGUARDANDO PEÇA'],
    ['EM_ANDAMENTO', 'EM ANDAMENTO'],
    ['FINALIZADA', 'FINALIZADA'],
    ['ENTREGUE', 'ENTREGUE'],
    ['CANCELADA', 'CANCELADA'],
  ])('should write %s as %s', (status, texto) => {
    expect(formatarStatusDaOs(status)).toBe(texto);
  });

  it('should replace the underscores when the status is not in the contract', () => {
    expect(formatarStatusDaOs('OUTRO_STATUS')).toBe('OUTRO STATUS');
  });

  it('should return an empty text when the status is empty', () => {
    expect(formatarStatusDaOs('')).toBe('');
  });
});

describe('tomDoStatusDaOs', () => {
  it('should give each contract status its own tone', () => {
    expect(new Set(STATUS_OS.map(tomDoStatusDaOs)).size).toBe(STATUS_OS.length);
  });

  it('should use the neutral badge when the status is not in the contract', () => {
    expect(tomDoStatusDaOs('OUTRO')).toBe('neutral');
  });
});
