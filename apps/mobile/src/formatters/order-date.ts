/** A data de entrega é um dia, sem hora: formatar em UTC impede que o fuso a troque. */
const DIA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/** "Hoje" é o da oficina, o mesmo que a API usa para recusar data passada. */
const DIA_DA_OFICINA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const DIA_POR_EXTENSO = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** `AAAA-MM-DD` vira "5 de novembro de 2026", para o leitor de tela. */
export function formatarDiaPorExtenso(iso: string): string {
  return DIA_POR_EXTENSO.format(new Date(`${iso}T00:00:00Z`));
}

/** `AAAA-MM-DD` vira `dd/mm/aaaa`. */
export function formatarDia(iso: string): string {
  return DIA.format(new Date(`${iso}T00:00:00Z`));
}

/** Instante UTC vira o dia `dd/mm/aaaa` no fuso da oficina (data de abertura da OS). */
export function formatarDiaDoInstante(instante: string): string {
  return DIA_DA_OFICINA.format(new Date(instante));
}

/** Máscara de digitação: só dígitos, com as barras entrando sozinhas. */
export function mascararDia(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4)]
    .filter((parte) => parte !== '')
    .join('/');
}

/** `dd/mm/aaaa` vira `AAAA-MM-DD`; `null` quando não é um dia que existe. */
export function diaDigitadoParaIso(texto: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (partes === null) {
    return null;
  }
  const [, dia, mes, ano] = partes;
  const iso = `${ano}-${mes}-${dia}`;
  const data = new Date(`${iso}T00:00:00Z`);
  // 31/02 vira março no `Date`: se o dia não volta igual, ele não existe.
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(iso) ? iso : null;
}

/** O dia de hoje na oficina, em `AAAA-MM-DD`. */
export function hojeNaOficina(agora: Date = new Date()): string {
  const [dia, mes, ano] = DIA_DA_OFICINA.format(agora).split('/');
  return `${ano}-${mes}-${dia}`;
}
