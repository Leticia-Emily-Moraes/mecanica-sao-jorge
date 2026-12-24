export type TipoDeItem = 'servico' | 'peca';

/** Opção do catálogo para incluir na OS: só o que o seletor mostra. */
export type OpcaoDeItem = {
  readonly id: number;
  readonly nome: string;
  /** Preço do catálogo hoje; o valor gravado na OS é o que a API congelar. */
  readonly valor: number;
};

export type NovoItem = {
  readonly tipo: TipoDeItem;
  readonly catalogoId: number;
  readonly quantidade: number;
};

/** Item já gravado, escolhido para sair da OS. */
export type ItemNaOs = {
  readonly tipo: TipoDeItem;
  readonly id: number;
  readonly nome: string;
  readonly quantidade: number;
  readonly valor: number;
  readonly subtotal: number;
};

export type ErroDoItem =
  | { readonly tipo: 'recusado'; readonly codigo: string | null; readonly mensagem: string | null }
  | { readonly tipo: 'quantidadeInvalida' }
  /** Outra gravação passou na frente. */
  | { readonly tipo: 'conflito' }
  /** A API não gravou. */
  | { readonly tipo: 'falha' }
  /** A resposta se perdeu e a releitura também: não se sabe se gravou. */
  | { readonly tipo: 'semConfirmacao' };
