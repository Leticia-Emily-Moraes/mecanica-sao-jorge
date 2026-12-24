import { formatarTempoEstimado } from './hours';

describe('formatarTempoEstimado', () => {
  it('should use the singular when below two hours', () => {
    expect(formatarTempoEstimado(1)).toBe('Tempo estimado: 1 hora');
    expect(formatarTempoEstimado(1.5)).toBe('Tempo estimado: 1,5 hora');
  });

  it('should use the plural from two hours on', () => {
    expect(formatarTempoEstimado(2)).toBe('Tempo estimado: 2 horas');
  });

  it('should say the time is missing when there is none', () => {
    expect(formatarTempoEstimado(null)).toBe('Tempo não informado');
  });
});
