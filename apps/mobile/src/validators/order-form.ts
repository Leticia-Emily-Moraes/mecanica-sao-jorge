import { diaDigitadoParaIso } from '@/formatters/order-date';

/** Ordem em que os campos aparecem na tela; o primeiro inválido recebe o foco. */
export const CAMPOS_DA_OS = [
  'clienteId',
  'veiculoId',
  'descricaoProblema',
  'previsaoEntrega',
] as const;

export type CampoDaOs = (typeof CAMPOS_DA_OS)[number];

/** Valores do formulário; `previsaoEntrega` como digitada (`dd/mm/aaaa`). */
export type ValoresDaOs = {
  readonly clienteId: number | null;
  readonly veiculoId: number | null;
  readonly descricaoProblema: string;
  readonly previsaoEntrega: string;
};

/** Limite do contrato para a descrição. */
export const MAX_DESCRICAO = 16383;

/** Chave i18n por campo, como texto; a tela traduz. */
export type ErrosDaOs = Readonly<Partial<Record<CampoDaOs, string>>>;

function erroDaPrevisao(digitada: string, hojeIso: string): string | undefined {
  if (digitada.trim() === '') {
    return 'os.criar.erro.previsaoObrigatoria';
  }
  const iso = diaDigitadoParaIso(digitada);
  if (iso === null) {
    return 'os.criar.erro.previsaoInvalida';
  }
  // Datas `AAAA-MM-DD` se comparam como texto.
  return iso < hojeIso ? 'os.criar.erro.previsaoPassada' : undefined;
}

/** `hojeIso` vem de fora para a regra ficar pura e testável. */
export function validarNovaOrdem(valores: ValoresDaOs, hojeIso: string): ErrosDaOs {
  const erros: Partial<Record<CampoDaOs, string>> = {};
  if (valores.clienteId === null) {
    erros.clienteId = 'os.criar.erro.clienteObrigatorio';
  }
  // Sem cliente o veículo está bloqueado e não é cobrado (frame N11).
  if (valores.clienteId !== null && valores.veiculoId === null) {
    erros.veiculoId = 'os.criar.erro.veiculoObrigatorio';
  }
  if (valores.descricaoProblema.trim() === '') {
    erros.descricaoProblema = 'os.criar.erro.problemaObrigatorio';
  }
  const previsao = erroDaPrevisao(valores.previsaoEntrega, hojeIso);
  if (previsao !== undefined) {
    erros.previsaoEntrega = previsao;
  }
  return erros;
}
