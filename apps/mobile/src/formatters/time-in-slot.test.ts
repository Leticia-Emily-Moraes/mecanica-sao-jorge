import { formatarTempoNaVaga } from './time-in-slot';

const AGORA = new Date('2026-12-25T12:00:00.000Z');

function ha(segundos: number): string {
  return new Date(AGORA.getTime() - segundos * 1000).toISOString();
}

describe('formatarTempoNaVaga', () => {
  it.each([
    [0, 'há menos de 1 min', 'há menos de 1 minuto'],
    [59, 'há menos de 1 min', 'há menos de 1 minuto'],
    [60, 'há 1 min', 'há 1 minuto'],
    [59 * 60 + 59, 'há 59 min', 'há 59 minutos'],
    [60 * 60, 'há 1 h', 'há 1 hora'],
    [23 * 3600 + 59 * 60, 'há 23 h', 'há 23 horas'],
    [24 * 3600, 'há 1 dia', 'há 1 dia'],
    [48 * 3600, 'há 2 dias', 'há 2 dias'],
  ])('should format %i elapsed seconds as "%s"', (segundos, visual, falado) => {
    expect(formatarTempoNaVaga(ha(segundos), AGORA)).toEqual({ visual, falado, informado: true });
  });

  it('should never show negative time when the entry is after the device clock', () => {
    expect(formatarTempoNaVaga(ha(-3600), AGORA).visual).toBe('há menos de 1 min');
  });

  it.each(['2026-12-25T10:00:00.123456Z', '2026-12-25T07:00:00-03:00', '2026-12-25T10:00:00Z'])(
    'should read the API date %s with time zone',
    (data) => {
      expect(formatarTempoNaVaga(data, new Date('2026-12-25T12:30:00Z')).visual).toBe('há 2 h');
    },
  );

  it.each([null, '', 'ontem', '2026-12-25T10:00:00', '2026-13-45T10:00:00Z'])(
    'should say the time is unknown when the date is %p',
    (data) => {
      expect(formatarTempoNaVaga(data, AGORA)).toEqual({
        visual: 'Tempo não informado',
        falado: 'tempo não informado',
        informado: false,
      });
    },
  );
});
