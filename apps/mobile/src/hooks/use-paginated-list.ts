import { useCallback, useEffect, useRef, useState } from 'react';

import { SEARCH_DEBOUNCE_MS } from '@/config/search';
import { RecursoNaoEncontradoError, RequisicaoCanceladaError } from '@/services/api-errors';
import type { Pagina } from '@/services/pagination';

import { useAuthenticatedRequest } from './use-authenticated-request';
import { useDebouncedValue } from './use-debounced-value';
import { useRefreshOnFocus } from './use-refresh-on-focus';

export interface ItemDeLista {
  readonly id: number;
}

/** Estado de uma lista paginada (ADR-030, D6). */
export type EstadoDeLista<T> =
  | { readonly tipo: 'carregando' }
  /** `naoEncontrado` marca o 404: o registro dono da lista não existe. */
  | { readonly tipo: 'erroConexao'; readonly naoEncontrado?: true }
  /** Sem termo e sem nenhum item cadastrado. */
  | { readonly tipo: 'vazio'; readonly falhaAoAtualizar?: true }
  /** Com termo e sem nenhum item que combine. */
  | { readonly tipo: 'semResultado'; readonly falhaAoAtualizar?: true }
  | {
      readonly tipo: 'sucesso';
      readonly itens: readonly T[];
      readonly total: number;
      readonly temMais: boolean;
      readonly carregandoMais: boolean;
      readonly falhaAoCarregarMais: boolean;
      readonly atualizando: boolean;
      readonly falhaAoAtualizar: boolean;
    };

export interface PaginatedList<T> {
  readonly estado: EstadoDeLista<T>;
  /** Texto do campo, como digitado. */
  readonly termo: string;
  /** Termo em uso na última busca, já aparado; vazio quando não há filtro. */
  readonly termoAplicado: string;
  readonly alterarTermo: (texto: string) => void;
  /** Limpa o campo e busca de imediato. */
  readonly limpar: () => void;
  /** Busca já, sem esperar a pausa da digitação (tecla de busca do teclado). */
  readonly buscarAgora: () => void;
  readonly carregarMais: () => void;
  readonly tentarNovamente: () => void;
  readonly atualizar: () => void;
}

export type ListarPagina<T> = (
  busca: { readonly q: string; readonly page: number },
  token: string,
  signal: AbortSignal,
) => Promise<Pagina<T>>;

function sucessoDe<T>(pagina: Pagina<T>): EstadoDeLista<T> & { tipo: 'sucesso' } {
  return {
    tipo: 'sucesso',
    itens: pagina.itens,
    total: pagina.totalItens,
    temMais: pagina.pagina + 1 < pagina.totalPaginas,
    carregandoMais: false,
    falhaAoCarregarMais: false,
    atualizando: false,
    falhaAoAtualizar: false,
  };
}

function semDuplicados<T extends ItemDeLista>(
  atuais: readonly T[],
  novos: readonly T[],
): readonly T[] {
  const ids = new Set(atuais.map((item) => item.id));
  return [...atuais, ...novos.filter((item) => !ids.has(item.id))];
}

/**
 * Lista paginada com busca (ADR-030 D6, ADR-031). A busca espera a pausa da
 * digitação, apara o termo e cancela a chamada anterior. `listar` precisa ser
 * estável (função de módulo ou `useCallback`): trocá-la recarrega a lista.
 * Nada vai para disco, log nem rota: a lista vive só neste estado.
 */
export function usePaginatedList<T extends ItemDeLista>(listar: ListarPagina<T>): PaginatedList<T> {
  const { executar } = useAuthenticatedRequest();
  const [termo, setTermo] = useState('');
  const [termoAplicado, setTermoAplicado] = useState('');
  const [estado, setEstado] = useState<EstadoDeLista<T>>({ tipo: 'carregando' });
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const paginaRef = useRef(0);
  const termoAplicadoRef = useRef(termoAplicado);
  termoAplicadoRef.current = termoAplicado;

  const termoAparado = termo.trim();
  const termoAtrasado = useDebouncedValue(termoAparado, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setTermoAplicado(termoAtrasado);
  }, [termoAtrasado]);

  const buscarPrimeiraPagina = useCallback(
    async (mantendoDados: boolean): Promise<void> => {
      const q = termoAplicadoRef.current;
      const resultado = await executar(
        (token, signal) => listar({ q, page: 0 }, token, signal),
        'lista',
      );

      if (resultado.ok) {
        paginaRef.current = 0;
        const pagina = resultado.valor;
        if (pagina.totalItens === 0) {
          setEstado({ tipo: q === '' ? 'vazio' : 'semResultado' });
          return;
        }
        setEstado(sucessoDe(pagina));
        return;
      }
      if (resultado.erro instanceof RequisicaoCanceladaError) {
        return;
      }
      if (mantendoDados) {
        setEstado((atual) => {
          if (atual.tipo === 'sucesso') {
            return { ...atual, atualizando: false, falhaAoAtualizar: true };
          }
          return atual.tipo === 'vazio' || atual.tipo === 'semResultado'
            ? { ...atual, falhaAoAtualizar: true }
            : atual;
        });
        return;
      }
      setEstado(
        resultado.erro instanceof RecursoNaoEncontradoError
          ? { tipo: 'erroConexao', naoEncontrado: true }
          : { tipo: 'erroConexao' },
      );
    },
    [executar, listar],
  );

  useEffect(() => {
    setEstado({ tipo: 'carregando' });
    void buscarPrimeiraPagina(false);
  }, [termoAplicado, buscarPrimeiraPagina]);

  const carregarMais = useCallback((): void => {
    const atual = estadoRef.current;
    if (atual.tipo !== 'sucesso' || !atual.temMais || atual.carregandoMais || atual.atualizando) {
      return;
    }
    setEstado({ ...atual, carregandoMais: true, falhaAoCarregarMais: false });
    const proxima = paginaRef.current + 1;
    const q = termoAplicadoRef.current;

    void executar((token, signal) => listar({ q, page: proxima }, token, signal), 'lista')
      .then((resultado) => {
        if (resultado.ok) {
          paginaRef.current = proxima;
          setEstado((corrente) =>
            corrente.tipo === 'sucesso'
              ? {
                  ...corrente,
                  itens: semDuplicados(corrente.itens, resultado.valor.itens),
                  total: resultado.valor.totalItens,
                  temMais: resultado.valor.pagina + 1 < resultado.valor.totalPaginas,
                  carregandoMais: false,
                }
              : corrente,
          );
          return;
        }
        if (resultado.erro instanceof RequisicaoCanceladaError) {
          return;
        }
        setEstado((corrente) =>
          corrente.tipo === 'sucesso'
            ? { ...corrente, carregandoMais: false, falhaAoCarregarMais: true }
            : corrente,
        );
      })
      .catch(() => {
        setEstado((corrente) =>
          corrente.tipo === 'sucesso'
            ? { ...corrente, carregandoMais: false, falhaAoCarregarMais: true }
            : corrente,
        );
      });
  }, [executar, listar]);

  const tentarNovamente = useCallback((): void => {
    setEstado({ tipo: 'carregando' });
    void buscarPrimeiraPagina(false);
  }, [buscarPrimeiraPagina]);

  const atualizar = useCallback((): void => {
    const atual = estadoRef.current;
    if (atual.tipo === 'sucesso') {
      // A primeira página aborta a próxima em andamento (mesmo canal).
      setEstado({ ...atual, atualizando: true, carregandoMais: false, falhaAoAtualizar: false });
      void buscarPrimeiraPagina(true);
      return;
    }
    if (atual.tipo === 'vazio' || atual.tipo === 'semResultado') {
      // Item criado em outro lugar tem de aparecer na volta à tela.
      void buscarPrimeiraPagina(true);
      return;
    }
    if (atual.tipo === 'erroConexao') {
      tentarNovamente();
    }
  }, [buscarPrimeiraPagina, tentarNovamente]);

  // Identidade estável no foco: `atualizar` muda junto com o filtro e, como dependência,
  // dispararia outra busca, que aborta a do filtro novo e mantém os dados antigos.
  const atualizarRef = useRef(atualizar);
  atualizarRef.current = atualizar;
  useRefreshOnFocus(useCallback(() => atualizarRef.current(), []));

  const alterarTermo = useCallback((texto: string): void => setTermo(texto), []);

  const limpar = useCallback((): void => {
    setTermo('');
    setTermoAplicado('');
  }, []);

  const buscarAgora = useCallback((): void => {
    setTermoAplicado(termoAparado);
  }, [termoAparado]);

  return {
    estado,
    termo,
    termoAplicado,
    alterarTermo,
    limpar,
    buscarAgora,
    carregarMais,
    tentarNovamente,
    atualizar,
  };
}
