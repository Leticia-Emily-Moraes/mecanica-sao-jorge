import { isChaveTexto, t } from '@/i18n/strings';

/** Texto do erro a partir da chave (local ou da API); chave desconhecida vira genérica. */
export function textoDoErro(chave: string | undefined): string | undefined {
  if (chave === undefined) {
    return undefined;
  }
  return isChaveTexto(chave) ? t(chave) : t('formulario.campo.invalido');
}
