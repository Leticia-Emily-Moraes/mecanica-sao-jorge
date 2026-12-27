package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

/** QA da listagem do financeiro (F31): bordas que o FinanceiroListagemIT nao cobre. */
class FinanceiroListagemQaIT extends OrdemServicoItemSuporte {

  private static final String ROTA = "/api/v1/financeiro";

  @BeforeEach
  @AfterEach
  void limpar() {
    jdbcTemplate.update("DELETE FROM financeiro");
    jdbcTemplate.update("DELETE FROM pagamentos");
    jdbcTemplate.update("DELETE FROM parcelas");
  }

  @ParameterizedTest
  @CsvSource({
    "?dataInicio=2028-02-29&dataFim=2028-02-29, 2028-02-29",
    "?dataInicio=2026-12-31&dataFim=2026-12-31, 2026-12-31",
    "?dataInicio=2027-01-01&dataFim=2027-01-01, 2027-01-01"
  })
  void shouldReturnOnlyThatDayWhenBothLimitsAreTheSame(String consulta, String dia)
      throws Exception {
    for (String data :
        List.of("2028-02-28", "2028-02-29", "2028-03-01", "2026-12-31", "2027-01-01")) {
      manual(data);
    }

    String corpo = corpo(consulta, 200);

    assertThat(datas(corpo)).containsExactly(dia);
  }

  @Test
  void shouldReturn400WhenPeriodIsInvertedByOneDay() throws Exception {
    String corpo = corpo("?dataInicio=2026-11-02&dataFim=2026-11-01", 400);

    assertThat(corpo).contains("A data inicial não pode ser posterior à data final");
  }

  @Test
  void shouldTreatLimitAsOpenWhenParameterIsEmpty() throws Exception {
    manual("2026-11-01");
    manual("2026-12-01");

    String corpo = corpo("?dataInicio=&dataFim=", 200);

    assertThat(datas(corpo)).containsExactly("2026-12-01", "2026-11-01");
  }

  @ParameterizedTest
  @ValueSource(strings = {"0000-01-01", "-2026-01-01", "2027-02-29"})
  void shouldReturn400WhenDateIsOutsideCalendarRange(String data) throws Exception {
    assertThat(corpo("?dataInicio=" + data, 400)).contains("use o formato yyyy-MM-dd");
  }

  @Test
  void shouldNeitherRepeatNorSkipWhenPagingThroughSameDate() throws Exception {
    List<Long> esperados = new ArrayList<>();
    for (int i = 0; i < 11; i++) {
      esperados.add(0, manual("2026-11-05"));
    }

    List<Long> lidos = new ArrayList<>();
    for (int pagina = 0; pagina < 4; pagina++) {
      lidos.addAll(ids(corpo("?size=3&page=" + pagina, 200)));
    }

    assertThat(lidos).containsExactlyElementsOf(esperados);
  }

  @Test
  void shouldOrderByDateBeforeIdWhenNewerIdHasOlderDate() throws Exception {
    long recente = manual("2026-11-20");
    long antigoComIdMaior = manual("2026-11-01");

    assertThat(ids(corpo("", 200))).containsExactly(recente, antigoComIdMaior);
  }

  @Test
  void shouldIgnoreSortParameterWhenClientSendsIt() throws Exception {
    long antigo = manual("2026-11-01");
    long recente = manual("2026-11-20");

    assertThat(ids(corpo("?sort=data,asc", 200))).containsExactly(recente, antigo);
  }

  @Test
  void shouldAcceptSizeLimitsAndCutAtHundredWhenThereAreMoreEntries() throws Exception {
    for (int i = 0; i < 101; i++) {
      manual("2026-11-05");
    }

    assertThat(ids(corpo("?size=1", 200))).hasSize(1);
    assertThat(ids(corpo("?size=100", 200))).hasSize(100);
    assertThat(ids(corpo("?size=100&page=1", 200))).hasSize(1);
    assertThat(corpo("?page=50", 200)).contains("\"itens\":[]", "\"totalItens\":101");
  }

  @ParameterizedTest
  @ValueSource(strings = {"?size=-1", "?size=2147483647"})
  void shouldReturn400WhenSizeIsOutOfRange(String consulta) throws Exception {
    assertThat(corpo(consulta, 400)).contains("de 1 a 100");
  }

  @Test
  void shouldKeepEachOriginWhenManualAndPaymentEntriesShareTheDate() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO clientes (nome, telefone) VALUES ('Joao Ficticio', '11911111111')");
    long outroCliente = ultimoId("clientes");
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca) VALUES (?, 'XYZ9876', 'Uno', 'M')",
        outroCliente);
    jdbcTemplate.update(
        "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, 'ABERTA')",
        outroCliente,
        ultimoId("veiculos"));
    long outraOs = ultimoId("ordens_servico");
    pagar(parcela(os), "60.00");
    long manual = manual("2026-11-05");
    pagar(parcela(outraOs), "40.00");

    String corpo = corpo("", 200);

    List<Map<String, Object>> itens = JsonPath.read(corpo, "$.itens[*]");
    assertThat(itens)
        .extracting(item -> item.get("clienteNome"))
        .containsExactly("Joao Ficticio", null, NOME_CLIENTE);
    assertThat(itens)
        .extracting(item -> item.get("ordemServicoId"))
        .containsExactly((int) outraOs, null, (int) os);
    assertThat(itens.get(1)).containsEntry("id", (int) manual).containsEntry("pagamentoId", null);
  }

  @ParameterizedTest
  @ValueSource(strings = {"ADMIN", "FUNCIONARIO"})
  void shouldListForBothProfilesWhenUserLogsInWithToken(String perfil) throws Exception {
    manual("2026-11-05");
    String email = perfil.toLowerCase() + "@oficina.test";
    jdbcTemplate.update(
        "INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES ('Teste', ?, ?, ?)",
        email,
        new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder()
            .encode("senha-ficticia-123"),
        perfil);
    String login =
        mockMvc
            .perform(
                post("/api/v1/auth/login")
                    .contentType("application/json")
                    .content(
                        "{\"email\":\"%s\",\"senha\":\"senha-ficticia-123\"}".formatted(email)))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    String token = JsonPath.read(login, "$.token");

    var resposta =
        mockMvc
            .perform(get(ROTA).header("Authorization", "Bearer " + token))
            .andReturn()
            .getResponse();
    var adulterado =
        mockMvc
            .perform(get(ROTA).header("Authorization", "Bearer " + token + "x"))
            .andReturn()
            .getResponse();

    assertThat(resposta.getStatus()).isEqualTo(200);
    assertThat(adulterado.getStatus()).isEqualTo(401);
    assertThat(adulterado.getContentAsString()).doesNotContain("itens");
  }

  @Test
  void shouldNotChangeDataWhenWriteMethodIsUsedOnTheList() throws Exception {
    manual("2026-11-05");

    for (var requisicao : List.of(post(ROTA), put(ROTA), patch(ROTA), delete(ROTA))) {
      var resposta = mockMvc.perform(requisicao.with(usuario())).andReturn().getResponse();

      assertThat(resposta.getStatus()).isEqualTo(405);
    }
    assertThat(contar("financeiro")).isEqualTo(1);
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

  private long manual(String data) {
    jdbcTemplate.update(
        "INSERT INTO financeiro (tipo, valor, data_movimento) VALUES ('SAIDA', 10.00, ?)", data);
    return ultimoId("financeiro");
  }

  private long parcela(long ordem) {
    jdbcTemplate.update(
        "INSERT INTO parcelas (ordem_id, numero, total_parcelas, valor_previsto, data_vencimento) "
            + "VALUES (?, 1, 1, 100.00, '2099-12-31')",
        ordem);
    return ultimoId("parcelas");
  }

  private void pagar(long parcela, String valor) throws Exception {
    enviar(
            post("/api/v1/parcelas/" + parcela + "/pagamentos"),
            "{\"valor\":%s,\"formaPagamento\":\"PIX\",\"data\":\"2026-11-05\"}".formatted(valor))
        .andExpect(status().isCreated());
  }
}
