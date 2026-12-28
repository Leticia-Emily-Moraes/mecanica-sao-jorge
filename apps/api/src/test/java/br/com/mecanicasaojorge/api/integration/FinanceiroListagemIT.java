package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManagerFactory;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.RequestBuilder;

/** Listagem do financeiro (F31) pela borda HTTP, contra MySQL real. Dados ficticios. */
@ExtendWith(OutputCaptureExtension.class)
class FinanceiroListagemIT extends OrdemServicoItemSuporte {

  private static final String ROTA = "/api/v1/financeiro";

  @Autowired JwtEncoder jwtEncoder;
  @Autowired EntityManagerFactory entityManagerFactory;

  @BeforeEach
  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @Test
  void shouldReturnOnlyEntriesInsidePeriodWhenBothLimitsAreSent() throws Exception {
    manual("2026-10-31");
    manual("2026-11-01");
    manual("2026-11-15");
    manual("2026-12-01");

    String corpo = corpo("?dataInicio=2026-11-01&dataFim=2026-11-30", 200);

    assertThat(datas(corpo)).containsExactly("2026-11-15", "2026-11-01");
  }

  @Test
  void shouldOrderByDateThenIdDescendingWhenNoFilterIsSent() throws Exception {
    long antigo = manual("2026-01-10");
    long primeiroDoDia = manual("2026-03-10");
    long segundoDoDia = manual("2026-03-10");
    long meio = manual("2026-02-10");

    String corpo = corpo("", 200);

    assertThat(ids(corpo)).containsExactly(segundoDoDia, primeiroDoDia, meio, antigo);
  }

  @ParameterizedTest
  @CsvSource({
    "?dataInicio=2026-11-01, '2026-12-01,2026-11-01'",
    "?dataFim=2026-11-01, '2026-11-01,2026-10-31'"
  })
  void shouldLeaveOtherSideOpenWhenOnlyOneLimitIsSent(String consulta, String esperadas)
      throws Exception {
    manual("2026-10-31");
    manual("2026-11-01");
    manual("2026-12-01");

    String corpo = corpo(consulta, 200);

    assertThat(datas(corpo)).containsExactly(esperadas.split(","));
  }

  @Test
  void shouldReturn400WhenStartDateIsAfterEndDate() throws Exception {
    String corpo = corpo("?dataInicio=2026-12-01&dataFim=2026-11-01", 400);

    assertThat(corpo)
        .contains("A data inicial não pode ser posterior à data final")
        .contains("\"codigo\":\"PARAMETRO_INVALIDO\"")
        .contains("\"chave\":\"financeiro.filtro.periodo.invertido\"");
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "01/11/2026",
        "2026-13-40",
        "2026-02-30",
        "2026-1-5",
        "2026-11-01T00:00:00",
        "2026-11-01+03:00",
        "+10000-01-01",
        "' OR 1=1--"
      })
  void shouldReturn400NamingParameterAndFormatWhenDateIsInvalid(String data) throws Exception {
    for (String parametro : List.of("dataInicio", "dataFim")) {
      var resposta =
          mockMvc
              .perform(get(ROTA).param(parametro, data).with(usuario()))
              .andReturn()
              .getResponse();

      assertThat(resposta.getStatus()).isEqualTo(400);
      assertThat(resposta.getContentAsString(StandardCharsets.UTF_8))
          .contains("Parâmetro " + parametro + " inválido: use o formato yyyy-MM-dd")
          .doesNotContain(data, "Exception");
    }
  }

  @Test
  void shouldReturn200WithEmptyListWhenPeriodHasNoEntry() throws Exception {
    manual("2026-10-31");

    String corpo = corpo("?dataInicio=2027-01-01&dataFim=2027-01-31", 200);

    assertThat(corpo)
        .isEqualTo(
            "{\"itens\":[],\"pagina\":0,\"tamanho\":20,\"totalItens\":0,\"totalPaginas\":0}");
  }

  @Test
  void shouldFilterByTypeBeforePaginatingWhenTypeSpansSeveralPages() throws Exception {
    for (int i = 0; i < 25; i++) {
      manual("2026-11-05");
      entrada("2026-11-05");
    }

    String primeira = corpo("?tipo=SAIDA", 200);
    String segunda = corpo("?tipo=SAIDA&page=1", 200);

    assertThat(tipos(primeira)).hasSize(20).containsOnly("SAIDA");
    assertThat(tipos(segunda)).hasSize(5).containsOnly("SAIDA");
    assertThat(numero(segunda, "$.totalItens")).isEqualTo(25);
    assertThat(numero(segunda, "$.totalPaginas")).isEqualTo(2);
    assertThat(ids(primeira)).doesNotContainAnyElementsOf(ids(segunda));
    assertThat(numero(corpo("?tipo=ENTRADA", 200), "$.totalItens")).isEqualTo(25);
    assertThat(numero(corpo("?tipo=", 200), "$.totalItens")).isEqualTo(50);
  }

  @Test
  void shouldCombineTypeWithPeriodWhenBothAreSent() throws Exception {
    manual("2026-10-31");
    long saida = manual("2026-11-01");
    entrada("2026-11-02");

    String corpo = corpo("?dataInicio=2026-11-01&dataFim=2026-11-30&tipo=SAIDA", 200);

    assertThat(ids(corpo)).containsExactly(saida);
  }

  @ParameterizedTest
  @ValueSource(strings = {"saida", "TRANSFERENCIA", "' OR 1=1--"})
  void shouldReturn400WhenTypeIsInvalid(String tipo) throws Exception {
    var resposta =
        mockMvc.perform(get(ROTA).param("tipo", tipo).with(usuario())).andReturn().getResponse();

    assertThat(resposta.getStatus()).isEqualTo(400);
    assertThat(resposta.getContentAsString(StandardCharsets.UTF_8))
        .contains("\"codigo\":\"PARAMETRO_INVALIDO\"", "Parametro invalido: tipo")
        .doesNotContain(tipo, "Exception");
  }

  @Test
  void shouldPaginateWithDefaultSizeOfTwenty() throws Exception {
    for (int i = 0; i < 45; i++) {
      manual("2026-11-05");
    }

    String ultima = corpo("?page=2&size=20", 200);
    String primeira = corpo("", 200);

    assertThat(ids(ultima)).hasSize(5);
    assertThat(numero(ultima, "$.totalItens")).isEqualTo(45);
    assertThat(numero(ultima, "$.totalPaginas")).isEqualTo(3);
    assertThat(ids(primeira)).hasSize(20).doesNotContainAnyElementsOf(ids(ultima));
    assertThat(numero(primeira, "$.tamanho")).isEqualTo(20);
    assertThat(ids(corpo("?size=100", 200))).hasSize(45);
    assertThat(ids(corpo("?page=2147483647&size=100", 200))).isEmpty();
  }

  @ParameterizedTest
  @CsvSource({
    "?size=101, de 1 a 100",
    "?size=0, de 1 a 100",
    "?page=-1, a partir de 0",
    "?size=abc, Parametro invalido: size",
    "?page=2147483648, Parametro invalido: page"
  })
  void shouldReturn400WhenPaginationIsInvalid(String consulta, String trecho) throws Exception {
    assertThat(corpo(consulta, 400)).contains(trecho);
  }

  @Test
  void shouldReturnOriginWhenEntryWasGeneratedByPayment() throws Exception {
    long parcela = parcela(1);
    pagar(parcela, "60.00", "2026-11-05");

    String corpo = corpo("", 200);

    Map<String, Object> item = JsonPath.read(corpo, "$.itens[0]");
    assertThat(item)
        .containsOnlyKeys(
            "id",
            "tipo",
            "valor",
            "data",
            "descricao",
            "pagamentoId",
            "ordemServicoId",
            "clienteId",
            "clienteNome",
            "parcela")
        .containsEntry("parcela", Map.of("numero", 1, "total", 21))
        .containsEntry("tipo", "ENTRADA")
        .containsEntry("data", "2026-11-05")
        .containsEntry("pagamentoId", (int) ultimoId("pagamentos"))
        .containsEntry("ordemServicoId", (int) os)
        .containsEntry("clienteId", (int) clienteId)
        .containsEntry("clienteNome", NOME_CLIENTE);
    assertThat(corpo).contains("\"valor\":60.00").doesNotContain("12345678909", "11900000000");
  }

  @Test
  void shouldReturnNullOriginWhenEntryIsManual() throws Exception {
    manual("2026-11-05");

    String corpo = corpo("", 200);

    assertThat(corpo)
        .contains(
            "\"pagamentoId\":null",
            "\"ordemServicoId\":null",
            "\"clienteId\":null",
            "\"clienteNome\":null",
            "\"parcela\":null");
  }

  @Test
  void shouldFormatAmountDateAndTypeAsNeutralValues() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO financeiro (tipo, valor, data_movimento) "
            + "VALUES ('SAIDA', 1250.50, '2026-11-12')");

    assertThat(corpo("", 200))
        .contains("\"valor\":1250.50,", "\"data\":\"2026-11-12\"", "\"tipo\":\"SAIDA\"")
        .doesNotContain("R$");
  }

  @Test
  void shouldReturn401WithoutEntryDataWhenTokenIsMissingOrExpired() throws Exception {
    manual("2026-11-05");
    Instant agora = Instant.now();
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .subject("3")
            .issuedAt(agora.minus(2, ChronoUnit.HOURS))
            .expiresAt(agora.minus(1, ChronoUnit.HOURS))
            .build();
    String expirado =
        jwtEncoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();

    for (RequestBuilder requisicao :
        List.of(get(ROTA), get(ROTA).header("Authorization", "Bearer " + expirado))) {
      var resposta = mockMvc.perform(requisicao).andReturn().getResponse();

      assertThat(resposta.getStatus()).isEqualTo(401);
      assertThat(resposta.getContentAsString()).doesNotContain("itens", "1500", "SAIDA");
    }
  }

  @Test
  void shouldDocumentParametersResponsesAndExamplesInOpenApi() throws Exception {
    String contrato =
        mockMvc
            .perform(get("/v3/api-docs"))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString(StandardCharsets.UTF_8);

    String operacao = "$.paths['/api/v1/financeiro'].get";
    List<String> parametros = JsonPath.read(contrato, operacao + ".parameters[*].name");
    Map<String, Object> respostas = JsonPath.read(contrato, operacao + ".responses");
    Map<String, Map<String, Object>> campos =
        JsonPath.read(contrato, "$.components.schemas.FinanceiroResponse.properties");
    assertThat(parametros).containsExactly("dataInicio", "dataFim", "tipo", "page", "size");
    assertThat(respostas).containsKeys("200", "400", "401");
    assertThat(campos)
        .containsOnlyKeys(
            "id",
            "tipo",
            "valor",
            "data",
            "descricao",
            "pagamentoId",
            "ordemServicoId",
            "clienteId",
            "clienteNome",
            "parcela")
        .allSatisfy(
            (nome, campo) -> {
              if (!nome.equals("parcela")) {
                assertThat(campo).containsKey("example");
              }
            });
  }

  @Test
  void shouldLogOnlyPeriodAndCountWhenEntriesAreListed(CapturedOutput saida) throws Exception {
    pagar(parcela(1), "60.00", "2026-11-05");
    int antes = saida.getAll().length();

    corpo("?dataInicio=2026-11-01&dataFim=2026-11-30", 200);

    assertThat(saida.getAll().substring(antes))
        .contains("financeiro.listar dataInicio=2026-11-01 dataFim=2026-11-30 tipo=null itens=1")
        .doesNotContain(NOME_CLIENTE, "clienteNome");
  }

  @Test
  void shouldRunSameNumberOfQueriesWhenPageGrows() throws Exception {
    for (int numero = 1; numero <= 21; numero++) {
      pagar(parcela(numero), "10.00", "2026-11-05");
    }
    Statistics consultas = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
    consultas.setStatisticsEnabled(true);

    consultas.clear();
    assertThat(ids(corpo("?size=2", 200))).hasSize(2);
    long comDois = consultas.getPrepareStatementCount();
    consultas.clear();
    assertThat(ids(corpo("?size=20", 200))).hasSize(20);
    long comVinte = consultas.getPrepareStatementCount();
    consultas.setStatisticsEnabled(false);

    assertThat(comDois).isEqualTo(2);
    assertThat(comVinte).isEqualTo(2);
  }

  @Test
  void shouldUseDateIndexWhenMigrationsRun() {
    List<String> colunas =
        jdbcTemplate.queryForList(
            "SELECT column_name FROM information_schema.statistics WHERE table_schema = DATABASE() "
                + "AND table_name = 'financeiro' AND index_name = 'idx_financeiro_data'",
            String.class);

    assertThat(colunas).containsExactly("data_movimento");
  }

  private String corpo(String consulta, int esperado) throws Exception {
    var resposta = mockMvc.perform(get(ROTA + consulta).with(usuario())).andReturn().getResponse();
    assertThat(resposta.getStatus()).isEqualTo(esperado);
    return resposta.getContentAsString(StandardCharsets.UTF_8);
  }

  private static List<String> datas(String corpo) {
    return JsonPath.read(corpo, "$.itens[*].data");
  }

  private static List<Long> ids(String corpo) {
    List<Number> ids = JsonPath.read(corpo, "$.itens[*].id");
    return ids.stream().map(Number::longValue).toList();
  }

  private static int numero(String corpo, String caminho) {
    return JsonPath.read(corpo, caminho);
  }

  private long manual(String data) {
    jdbcTemplate.update(
        "INSERT INTO financeiro (tipo, valor, data_movimento, descricao) "
            + "VALUES ('SAIDA', 1500.00, ?, 'Aluguel ficticio')",
        data);
    return ultimoId("financeiro");
  }

  private void entrada(String data) {
    jdbcTemplate.update(
        "INSERT INTO financeiro (tipo, valor, data_movimento) VALUES ('ENTRADA', 10.00, ?)", data);
  }

  private static List<String> tipos(String corpo) {
    return JsonPath.read(corpo, "$.itens[*].tipo");
  }

  private long parcela(int numero) {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, ?, 21, 100.00, '2099-12-31')",
        os,
        numero);
    return ultimoId("parcelas");
  }

  private void pagar(long parcela, String valor, String data) throws Exception {
    enviar(
            post("/api/v1/parcelas/" + parcela + "/pagamentos"),
            "{\"valor\":%s,\"formaPagamento\":\"PIX\",\"data\":\"%s\"}".formatted(valor, data))
        .andExpect(status().isCreated());
  }
}
