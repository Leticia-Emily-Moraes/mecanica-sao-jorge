import { formatarDataHora } from './date-time';

describe('formatarDataHora', () => {
  it('should show day, month, year and time in pt-BR order', () => {
    const local = new Date(2026, 10, 23, 14, 5).toISOString();

    expect(formatarDataHora(local)).toMatch(/^23\/11\/2026,? 14:05$/);
  });
});
