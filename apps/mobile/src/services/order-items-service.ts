import { chamarApi } from './api-request';
import { isOrdemDetalhe, type OrdemDetalhe } from './order-detail-types';
import type { NovoItem, OpcaoDeItem, TipoDeItem } from './order-items-types';
import type { Pagina } from './pagination';
import { listarPecas } from './parts-service';
import { listarServicos } from './service-catalog-service';

const COLECAO: Readonly<Record<TipoDeItem, string>> = {
  servico: 'itens-servico',
  peca: 'itens-pecas',
};

function caminhoDosItens(ordemId: number, tipo: TipoDeItem): string {
  return `/ordens-servico/${encodeURIComponent(ordemId)}/${COLECAO[tipo]}`;
}

/** `POST .../itens-servico` ou `.../itens-pecas`: o valor é congelado pela API. */
export function adicionarItem(
  ordemId: number,
  item: NovoItem,
  token: string,
  signal: AbortSignal,
): Promise<OrdemDetalhe> {
  const chave = item.tipo === 'servico' ? 'servicoId' : 'pecaId';
  return chamarApi({
    caminho: caminhoDosItens(ordemId, item.tipo),
    metodo: 'POST',
    corpo: { [chave]: item.catalogoId, quantidade: item.quantidade },
    token,
    signal,
    guarda: isOrdemDetalhe,
  });
}

/** O `204` não tem corpo. */
function isSemCorpo(valor: unknown): valor is undefined {
  return valor === undefined;
}

/** `DELETE .../{itemId}`: responde `204`. */
export function removerItem(
  ordemId: number,
  item: { readonly tipo: TipoDeItem; readonly id: number },
  token: string,
  signal: AbortSignal,
): Promise<undefined> {
  return chamarApi({
    caminho: `${caminhoDosItens(ordemId, item.tipo)}/${encodeURIComponent(item.id)}`,
    metodo: 'DELETE',
    token,
    signal,
    guarda: isSemCorpo,
  });
}

/** Serviços ativos do catálogo, para o seletor. */
export async function buscarServicosParaOs(
  busca: { readonly q: string; readonly page: number },
  token: string,
  signal: AbortSignal,
): Promise<Pagina<OpcaoDeItem>> {
  const pagina = await listarServicos({ ...busca, ativo: true }, token, signal);
  return {
    ...pagina,
    itens: pagina.itens.map(({ id, nome, valorPadraoMaoObra }) => ({
      id,
      nome,
      valor: valorPadraoMaoObra,
    })),
  };
}

/** Peças do catálogo. A lista não diz quais estão inativas: a API recusa na inclusão. */
export async function buscarPecasParaOs(
  busca: { readonly q: string; readonly page: number },
  token: string,
  signal: AbortSignal,
): Promise<Pagina<OpcaoDeItem>> {
  const pagina = await listarPecas(busca, token, signal);
  return {
    ...pagina,
    itens: pagina.itens.map(({ id, nome, precoVenda }) => ({ id, nome, valor: precoVenda })),
  };
}
