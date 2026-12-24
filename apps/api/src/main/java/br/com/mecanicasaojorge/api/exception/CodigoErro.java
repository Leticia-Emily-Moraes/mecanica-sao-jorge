package br.com.mecanicasaojorge.api.exception;

/**
 * Codigo estavel do erro (ADR-041). O JSON leva o {@code name()} da constante, que e o contrato:
 * renomear e mudanca incompativel. Nunca e montado com entrada, mensagem de excecao ou valor
 * rejeitado. Acrescentar codigo exige a linha em {@code CodigoErroTest} e em {@code
 * docs/api/erros.md}.
 */
public enum CodigoErro {
  // Genericos, emitidos pelo handler para qualquer rota.
  VALIDACAO_CAMPO,
  PARAMETRO_INVALIDO,
  CORPO_INVALIDO,
  NAO_AUTENTICADO,
  RECURSO_NAO_ENCONTRADO,
  METODO_NAO_PERMITIDO,
  GRAVACAO_SIMULTANEA,
  TIPO_CONTEUDO_NAO_SUPORTADO,
  ERRO_INTERNO,
  // De dominio.
  AUTH_CREDENCIAIS_INVALIDAS,
  CLIENTE_NAO_ENCONTRADO,
  VEICULO_NAO_ENCONTRADO,
  CLIENTE_CPF_DUPLICADO,
  CLIENTE_EMAIL_DUPLICADO,
  VEICULO_PLACA_DUPLICADA,
  SERVICO_NOME_DUPLICADO,
  SERVICO_NAO_ENCONTRADO,
  PECA_CODIGO_DUPLICADO,
  PECA_NAO_ENCONTRADA,
  ESTOQUE_INSUFICIENTE,
  VEICULO_DE_OUTRO_CLIENTE,
  ORDEM_SERVICO_NAO_ENCONTRADA,
  OS_ITEM_NAO_ENCONTRADO,
  OS_STATUS_NAO_EDITAVEL,
  SERVICO_INATIVO,
  PECA_INATIVA,
  OS_DESCONTO_MAIOR_QUE_ITENS,
  OS_DESCONTO_IMPEDE_REMOCAO,
  OS_VALOR_ACIMA_DO_LIMITE,
  OS_TRANSICAO_INVALIDA
}
