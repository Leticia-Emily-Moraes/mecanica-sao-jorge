export type SecaoDoCatalogo = 'servicos' | 'pecas';

/** A aba Catálogo volta para a última seção vista enquanto o app está aberto. */
let secaoAtual: SecaoDoCatalogo = 'servicos';

export function lerSecaoDoCatalogo(): SecaoDoCatalogo {
  return secaoAtual;
}

export function guardarSecaoDoCatalogo(secao: SecaoDoCatalogo): void {
  secaoAtual = secao;
}
