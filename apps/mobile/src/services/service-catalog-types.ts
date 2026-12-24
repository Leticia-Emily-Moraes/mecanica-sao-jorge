import { isPaginaDe, type Pagina } from './pagination';
import { isId, isRecord } from './type-guards';

/** Serviço do catálogo, igual na lista e nas respostas de `POST` e `PUT`. */
export interface Servico {
  readonly id: number;
  readonly nome: string;
  readonly valorPadraoMaoObra: number;
  readonly tempoEstimadoHoras: number | null;
  readonly ativo: boolean;
}

export function isServico(valor: unknown): valor is Servico {
  return (
    isRecord(valor) &&
    isId(valor.id) &&
    typeof valor.nome === 'string' &&
    typeof valor.valorPadraoMaoObra === 'number' &&
    (valor.tempoEstimadoHoras === null || typeof valor.tempoEstimadoHoras === 'number') &&
    typeof valor.ativo === 'boolean'
  );
}

export function isPaginaDeServicos(valor: unknown): valor is Pagina<Servico> {
  return isPaginaDe(valor, isServico);
}
