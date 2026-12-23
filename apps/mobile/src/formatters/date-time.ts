const FORMATO = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** Data e hora curtas, no fuso do aparelho. */
export function formatarDataHora(iso: string): string {
  return FORMATO.format(new Date(iso));
}
