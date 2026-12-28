package br.com.mecanicasaojorge.api.exception;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Arrays;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;

/** Lista congelada do catalogo (ADR-041, regra 8): mudar aqui e mudar o contrato publico. */
class CodigoErroTest {

  private static final Pattern FORMATO = Pattern.compile("^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$");

  @Test
  void shouldKeepFrozenCatalogWhenCodesAreListed() {
    assertThat(Arrays.stream(CodigoErro.values()).map(Enum::name))
        .containsExactlyInAnyOrder(
            "VALIDACAO_CAMPO",
            "PARAMETRO_INVALIDO",
            "CORPO_INVALIDO",
            "NAO_AUTENTICADO",
            "RECURSO_NAO_ENCONTRADO",
            "METODO_NAO_PERMITIDO",
            "GRAVACAO_SIMULTANEA",
            "TIPO_CONTEUDO_NAO_SUPORTADO",
            "ERRO_INTERNO",
            "AUTH_CREDENCIAIS_INVALIDAS",
            "CLIENTE_NAO_ENCONTRADO",
            "VEICULO_NAO_ENCONTRADO",
            "CLIENTE_CPF_DUPLICADO",
            "CLIENTE_EMAIL_DUPLICADO",
            "VEICULO_PLACA_DUPLICADA",
            "SERVICO_NOME_DUPLICADO",
            "SERVICO_NAO_ENCONTRADO",
            "PECA_CODIGO_DUPLICADO",
            "PECA_NAO_ENCONTRADA",
            "ESTOQUE_INSUFICIENTE",
            "VEICULO_DE_OUTRO_CLIENTE",
            "ORDEM_SERVICO_NAO_ENCONTRADA",
            "OS_ITEM_NAO_ENCONTRADO",
            "OS_STATUS_NAO_EDITAVEL",
            "SERVICO_INATIVO",
            "PECA_INATIVA",
            "OS_DESCONTO_MAIOR_QUE_ITENS",
            "OS_DESCONTO_IMPEDE_REMOCAO",
            "OS_VALOR_ACIMA_DO_LIMITE",
            "OS_TRANSICAO_INVALIDA",
            "OS_PARCELAS_STATUS_INVALIDO",
            "OS_PARCELAS_JA_GERADAS",
            "OS_PARCELAS_TOTAL_ZERO",
            "PARCELA_NAO_ENCONTRADA",
            "PARCELA_QUITADA",
            "PAGAMENTO_EXCEDE_SALDO",
            "LANCAMENTO_NAO_ENCONTRADO",
            "VAGA_NAO_ENCONTRADA",
            "VAGA_OCUPADA",
            "VEICULO_EM_OUTRA_VAGA",
            "CHAVE_IDEMPOTENCIA_REUTILIZADA");
  }

  @Test
  void shouldMatchNameFormatWhenCodeIsDeclared() {
    assertThat(Arrays.stream(CodigoErro.values()).map(Enum::name))
        .allMatch(n -> FORMATO.matcher(n).matches());
  }
}
