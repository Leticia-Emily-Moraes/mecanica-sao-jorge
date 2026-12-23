import { lerDecimal, lerInteiro } from '@/formatters/decimal-input';
import type { PecaEdicaoEntrada, PecaEntrada } from '@/services/parts-service';
import type { ServicoEntrada } from '@/services/service-catalog-service';
import type { MovimentacaoEntrada } from '@/services/stock-movements-service';

/** Chave i18n por campo, igual à `chave` da API; a tela traduz. */
export type ErrosDeFormulario<Campo extends string> = Readonly<Partial<Record<Campo, string>>>;

const VALOR_MAXIMO = 99999999.99;
const TEMPO_MAXIMO = 999.99;
export const NOME_SERVICO_MAXIMO = 100;
export const NOME_PECA_MAXIMO = 120;
export const CODIGO_PECA_MAXIMO = 50;
export const MOTIVO_MAXIMO = 255;

function isDecimalPositivo(texto: string, maximo: number): boolean {
  const numero = lerDecimal(texto);
  return numero !== null && numero > 0 && numero <= maximo;
}

/** `obrigatorio`, `tamanho` ou `null`, medido depois de aparar. */
function erroDeTexto(valor: string, maximo: number): 'obrigatorio' | 'tamanho' | null {
  const { length } = valor.trim();
  if (length === 0) {
    return 'obrigatorio';
  }
  return length > maximo ? 'tamanho' : null;
}

export function validarServico(entrada: ServicoEntrada): ErrosDeFormulario<keyof ServicoEntrada> {
  const erros: Partial<Record<keyof ServicoEntrada, string>> = {};
  const nome = erroDeTexto(entrada.nome, NOME_SERVICO_MAXIMO);
  if (nome !== null) {
    erros.nome = `servico.form.nome.${nome}`;
  }
  if (!isDecimalPositivo(entrada.valorPadraoMaoObra, VALOR_MAXIMO)) {
    erros.valorPadraoMaoObra = 'servico.form.valorPadraoMaoObra.invalido';
  }
  if (!isDecimalPositivo(entrada.tempoEstimadoHoras, TEMPO_MAXIMO)) {
    erros.tempoEstimadoHoras = 'servico.form.tempoEstimadoHoras.invalido';
  }
  return erros;
}

export function validarEdicaoDePeca(
  entrada: PecaEdicaoEntrada,
): ErrosDeFormulario<keyof PecaEdicaoEntrada> {
  const erros: Partial<Record<keyof PecaEdicaoEntrada, string>> = {};
  const nome = erroDeTexto(entrada.nome, NOME_PECA_MAXIMO);
  if (nome !== null) {
    erros.nome = `peca.form.nome.${nome}`;
  }
  if (!isDecimalPositivo(entrada.custo, VALOR_MAXIMO)) {
    erros.custo = 'peca.form.custo.invalido';
  }
  if (!isDecimalPositivo(entrada.precoVenda, VALOR_MAXIMO)) {
    erros.precoVenda = 'peca.form.precoVenda.invalido';
  }
  if (lerInteiro(entrada.estoqueMinimo) === null) {
    erros.estoqueMinimo = 'peca.form.estoqueMinimo.invalido';
  }
  return erros;
}

export function validarPeca(entrada: PecaEntrada): ErrosDeFormulario<keyof PecaEntrada> {
  const erros: Partial<Record<keyof PecaEntrada, string>> = { ...validarEdicaoDePeca(entrada) };
  const codigo = erroDeTexto(entrada.codigo, CODIGO_PECA_MAXIMO);
  if (codigo !== null) {
    erros.codigo = `peca.form.codigo.${codigo}`;
  }
  if (lerInteiro(entrada.quantidadeInicial) === null) {
    erros.quantidadeInicial = 'peca.form.quantidadeInicial.invalida';
  }
  return erros;
}

/** Valores do formulário: nenhum tipo vem escolhido (frame M1). */
export type MovimentacaoFormulario = Omit<MovimentacaoEntrada, 'tipo'> & {
  readonly tipo: MovimentacaoEntrada['tipo'] | null;
};

export function validarMovimentacao(
  entrada: MovimentacaoFormulario,
): ErrosDeFormulario<'tipo' | 'quantidade' | 'motivo'> {
  const erros: Partial<Record<'tipo' | 'quantidade' | 'motivo', string>> = {};
  if (entrada.tipo === null) {
    erros.tipo = 'movimentacao.form.tipo.obrigatorio';
  }
  const quantidade = lerInteiro(entrada.quantidade);
  const minimo = entrada.tipo === 'AJUSTE' ? 0 : 1;
  if (quantidade === null || quantidade < minimo) {
    erros.quantidade = 'movimentacao.form.quantidade.invalida';
  }
  const motivo = erroDeTexto(entrada.motivo, MOTIVO_MAXIMO);
  if (motivo !== null) {
    erros.motivo = `movimentacao.form.motivo.${motivo}`;
  }
  return erros;
}
