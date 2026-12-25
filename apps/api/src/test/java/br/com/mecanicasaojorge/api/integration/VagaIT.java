package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.nullValue;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Rotas de vaga (F48, US-VAGA-01 a 16) contra MySQL 8.4 real, com as migrations pelo Flyway.
 * Placas e nomes ficticios; o relogio do servidor e controlado pelo teste.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
@ExtendWith(OutputCaptureExtension.class)
class VagaIT {

  private static final Instant ENTRADA = Instant.parse("2026-12-25T12:30:00.123456Z");
  private static final Instant DEPOIS = ENTRADA.plusSeconds(7200);
  private static final String PLACA_A = "ABC1D23";
  private static final String PLACA_B = "XYZ9K87";
  private static final String NOME_CLIENTE = "Ana Exemplo";
  private static final String TELEFONE = "11999990000";
  private static final String CPF = "52998224725";

  @Container
  static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withDatabaseName("mecanica_sao_jorge_it")
          .withUsername("mecanica_it")
          .withPassword("mecanica_it_password");

  @DynamicPropertySource
  static void datasourceProperties(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", MYSQL::getJdbcUrl);
    registry.add("spring.datasource.username", MYSQL::getUsername);
    registry.add("spring.datasource.password", MYSQL::getPassword);
    registry.add("jwt.secret", () -> "it-test-secret-nao-usar-em-producao-0123456789");
  }

  @Autowired private MockMvc mockMvc;
  @Autowired private JdbcTemplate jdbcTemplate;
  @MockitoBean private Clock clock;

  private long veiculoA;
  private long veiculoB;

  @BeforeEach
  void setUp() {
    liberarTudo();
    jdbcTemplate.update("DELETE FROM veiculos");
    jdbcTemplate.update("DELETE FROM clientes");
    jdbcTemplate.update(
        "INSERT INTO clientes (nome, telefone, cpf) VALUES (?, ?, ?)",
        NOME_CLIENTE,
        TELEFONE,
        CPF);
    long clienteId = jdbcTemplate.queryForObject("SELECT id FROM clientes", Long.class);
    veiculoA = inserirVeiculo(clienteId, PLACA_A, "Uno");
    veiculoB = inserirVeiculo(clienteId, PLACA_B, "Gol");
    relogioEm(ENTRADA);
  }

  // US-VAGA-12
  @Test
  void shouldListThreeFreeSpotsWhenDatabaseIsFresh() throws Exception {
    listar()
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[*].numero", contains(1, 2, 3)))
        .andExpect(jsonPath("$[0].veiculo").value(nullValue()))
        .andExpect(jsonPath("$[0].ocupadaDesde").value(nullValue()))
        .andExpect(jsonPath("$[1].veiculo").value(nullValue()))
        .andExpect(jsonPath("$[2].veiculo").value(nullValue()))
        .andExpect(jsonPath("$[2].ocupadaDesde").value(nullValue()));
  }

  // US-VAGA-01
  @Test
  void shouldListVehiclesWithoutOwnerDataWhenSpotsAreOccupied() throws Exception {
    ocupar(1, veiculoA).andExpect(status().isOk());
    ocupar(3, veiculoB).andExpect(status().isOk());

    MvcResult resultado =
        listar()
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].numero", contains(1, 2, 3)))
            .andExpect(jsonPath("$[0].veiculo.id").value(veiculoA))
            .andExpect(jsonPath("$[0].veiculo.modelo").value("Uno"))
            .andExpect(jsonPath("$[0].veiculo.placa").value(PLACA_A))
            .andExpect(jsonPath("$[0].ocupadaDesde").value(ENTRADA.toString()))
            .andExpect(jsonPath("$[1].veiculo").value(nullValue()))
            .andExpect(jsonPath("$[1].ocupadaDesde").value(nullValue()))
            .andExpect(jsonPath("$[2].veiculo.id").value(veiculoB))
            .andReturn();

    assertThat(resultado.getResponse().getContentAsString())
        .doesNotContain(NOME_CLIENTE, TELEFONE, CPF, "cliente");
  }

  // US-VAGA-02 e US-VAGA-16
  @Test
  void shouldUseServerInstantWhenBodyCarriesAnotherDate() throws Exception {
    chamarPut(
            "1",
            "{\"veiculoId\":" + veiculoA + ",\"ocupadaDesde\":\"2020-01-01T00:00:00Z\"}")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.numero").value(1))
        .andExpect(jsonPath("$.veiculo.id").value(veiculoA))
        .andExpect(jsonPath("$.ocupadaDesde").value(ENTRADA.toString()));

    listar().andExpect(jsonPath("$[0].ocupadaDesde").value(ENTRADA.toString()));
  }

  // US-VAGA-03
  @Test
  void shouldReturn409AndKeepOccupantWhenSpotIsTaken() throws Exception {
    ocupar(1, veiculoA);
    relogioEm(DEPOIS);

    ocupar(1, veiculoB)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("VAGA_OCUPADA"))
        .andExpect(
            jsonPath("$.mensagem").value("Vaga já ocupada. Libere a vaga antes de ocupar"));

    esperarOcupacao(1, veiculoA, ENTRADA);
  }

  // US-VAGA-04
  @Test
  void shouldReturn409AndChangeNothingWhenVehicleIsInAnotherSpot() throws Exception {
    ocupar(1, veiculoA);

    ocupar(2, veiculoA)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("VEICULO_EM_OUTRA_VAGA"))
        .andExpect(jsonPath("$.mensagem").value("Veículo já está em outra vaga"));

    esperarOcupacao(1, veiculoA, ENTRADA);
    esperarLivre(2);
  }

  // US-VAGA-05
  @Test
  void shouldKeepOriginalInstantWhenSameVehicleRepeats() throws Exception {
    ocupar(1, veiculoA);
    relogioEm(DEPOIS);

    ocupar(1, veiculoA)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ocupadaDesde").value(ENTRADA.toString()));

    esperarOcupacao(1, veiculoA, ENTRADA);
  }

  // US-VAGA-06 e US-VAGA-15
  @Test
  void shouldReleaseAndAcceptNewEntryWithNewInstant() throws Exception {
    ocupar(1, veiculoA);

    liberar("1").andExpect(status().isNoContent());
    esperarLivre(1);
    liberar("1").andExpect(status().isNoContent());
    esperarLivre(1);

    relogioEm(DEPOIS);
    ocupar(1, veiculoA)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ocupadaDesde").value(DEPOIS.toString()));
  }

  // US-VAGA-07
  @Test
  void shouldReturn404AndChangeNothingWhenSpotOrVehicleDoesNotExist() throws Exception {
    ocupar(99, veiculoA)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("VAGA_NAO_ENCONTRADA"));
    ocupar(1, 999_999L)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("VEICULO_NAO_ENCONTRADO"));

    assertThat(ocupadas()).isZero();
  }

  // US-VAGA-10
  @ParameterizedTest
  @ValueSource(
      strings = {
        "{}",
        "{\"veiculoId\":null}",
        "{\"veiculoId\":\"1\"}",
        "{\"veiculoId\":\"abc\"}",
        "{\"veiculoId\":1.5}",
        "{\"veiculoId\":true}",
        "{\"veiculoId\":{}}",
        "{\"veiculoId\":0}",
        "{\"veiculoId\":-1}",
        "{\"veiculoId\":99999999999999999999}",
        "{\"veiculoId\":",
        "[]",
        "null",
        ""
      })
  void shouldReturn400AndChangeNothingWhenBodyIsInvalid(String corpo) throws Exception {
    chamarPut("1", corpo).andExpect(status().isBadRequest());

    assertThat(ocupadas()).isZero();
  }

  // US-VAGA-10
  @ParameterizedTest
  @ValueSource(strings = {"abc", "1.5", "0", "-1"})
  void shouldReturn400WhenSpotIdIsInvalid(String id) throws Exception {
    chamarPut(id, "{\"veiculoId\":" + veiculoA + "}").andExpect(status().isBadRequest());
    liberar(id).andExpect(status().isBadRequest());

    assertThat(ocupadas()).isZero();
  }

  // US-VAGA-11
  @Test
  void shouldReturn404WhenReleasingUnknownSpot() throws Exception {
    liberar("99")
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("VAGA_NAO_ENCONTRADA"));
  }

  // US-VAGA-09
  @ParameterizedTest
  @ValueSource(strings = {"", "Bearer token-invalido"})
  void shouldReturn401AndChangeNothingWithoutValidToken(String autorizacao) throws Exception {
    jdbcTemplate.update(
        "UPDATE vagas SET veiculo_id = ?, ocupada_em = UTC_TIMESTAMP(6) WHERE id = 1", veiculoA);

    for (MockHttpServletRequestBuilder requisicao :
        List.of(
            get("/api/v1/vagas"),
            put("/api/v1/vagas/2/ocupacao").content("{\"veiculoId\":" + veiculoB + "}"),
            delete("/api/v1/vagas/1/ocupacao"))) {
      requisicao.contentType(MediaType.APPLICATION_JSON);
      if (!autorizacao.isEmpty()) {
        requisicao.header(HttpHeaders.AUTHORIZATION, autorizacao);
      }
      mockMvc.perform(requisicao).andExpect(status().isUnauthorized());
    }

    assertThat(ocupadas()).isEqualTo(1);
    assertThat(veiculoNaVaga(1)).isEqualTo(veiculoA);
  }

  // US-VAGA-08
  @RepeatedTest(10)
  void shouldAcceptOnlyOneCallWhenTwoVehiclesRaceForTheSameSpot() throws Exception {
    List<MvcResult> resultados = simultaneas(1, veiculoA, 1, veiculoB);

    assertThat(resultados)
        .extracting(r -> r.getResponse().getStatus())
        .containsExactlyInAnyOrder(200, 409);
    long vencedor = resultados.get(0).getResponse().getStatus() == 200 ? veiculoA : veiculoB;
    MvcResult recusada =
        resultados.stream().filter(r -> r.getResponse().getStatus() == 409).findFirst().orElseThrow();
    assertThat(recusada.getResponse().getContentAsString()).contains("VAGA_OCUPADA");
    esperarOcupacao(1, vencedor, ENTRADA);
    assertThat(ocupadas()).isEqualTo(1);
  }

  // US-VAGA-13
  @RepeatedTest(10)
  void shouldAcceptOnlyOneCallWhenTheSameVehicleRacesForTwoSpots() throws Exception {
    List<MvcResult> resultados = simultaneas(1, veiculoA, 2, veiculoA);

    assertThat(resultados)
        .extracting(r -> r.getResponse().getStatus())
        .containsExactlyInAnyOrder(200, 409);
    MvcResult recusada =
        resultados.stream().filter(r -> r.getResponse().getStatus() == 409).findFirst().orElseThrow();
    assertThat(recusada.getResponse().getContentAsString()).contains("VEICULO_EM_OUTRA_VAGA");
    assertThat(ocupadas()).isEqualTo(1);
  }

  // US-VAGA-14
  @Test
  void shouldNotLogPlateWhenOccupyingRefusingAndReleasing(CapturedOutput saida) throws Exception {
    ocupar(1, veiculoA).andExpect(status().isOk());
    ocupar(1, veiculoB).andExpect(status().isConflict());
    ocupar(2, veiculoA).andExpect(status().isConflict());
    listar().andExpect(status().isOk());
    liberar("1").andExpect(status().isNoContent());

    assertThat(saida.getAll())
        .contains("vagas.ocupar ", "vagas.liberar ")
        .doesNotContain(PLACA_A, PLACA_B, NOME_CLIENTE);
  }

  @Test
  void shouldRejectHalfFilledOccupationAndDuplicatedVehicleInTheDatabase() {
    assertThatThrownBy(
            () -> jdbcTemplate.update("UPDATE vagas SET veiculo_id = ? WHERE id = 1", veiculoA))
        .hasMessageContaining("ck_vagas_ocupacao");
    assertThatThrownBy(
            () ->
                jdbcTemplate.update(
                    "UPDATE vagas SET ocupada_em = UTC_TIMESTAMP(6) WHERE id = 1"))
        .hasMessageContaining("ck_vagas_ocupacao");
    assertThatThrownBy(
            () ->
                jdbcTemplate.update(
                    "UPDATE vagas SET veiculo_id = ?, ocupada_em = UTC_TIMESTAMP(6)", veiculoA))
        .hasMessageContaining("uk_vagas_veiculo");
    assertThatThrownBy(() -> jdbcTemplate.update("INSERT INTO vagas (numero) VALUES (1)"))
        .hasMessageContaining("uk_vagas_numero");
  }

  private List<MvcResult> simultaneas(int vagaUm, long veiculoUm, int vagaDois, long veiculoDois)
      throws Exception {
    CountDownLatch largada = new CountDownLatch(1);
    ExecutorService executor = Executors.newFixedThreadPool(2);
    try {
      List<Future<MvcResult>> chamadas = new ArrayList<>();
      for (long[] par : new long[][] {{vagaUm, veiculoUm}, {vagaDois, veiculoDois}}) {
        chamadas.add(
            executor.submit(
                () -> {
                  largada.await();
                  return ocupar(par[0], par[1]).andReturn();
                }));
      }
      largada.countDown();
      List<MvcResult> resultados = new ArrayList<>();
      for (Future<MvcResult> chamada : chamadas) {
        resultados.add(chamada.get(20, TimeUnit.SECONDS));
      }
      return resultados;
    } finally {
      executor.shutdownNow();
    }
  }

  private void relogioEm(Instant instante) {
    when(clock.instant()).thenReturn(instante);
  }

  private ResultActions listar() throws Exception {
    return mockMvc.perform(get("/api/v1/vagas").with(jwt()));
  }

  private ResultActions ocupar(long vaga, long veiculo) throws Exception {
    return chamarPut(String.valueOf(vaga), "{\"veiculoId\":" + veiculo + "}");
  }

  private ResultActions chamarPut(String vaga, String corpo) throws Exception {
    return mockMvc.perform(
        put("/api/v1/vagas/{id}/ocupacao", vaga)
            .with(jwt())
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo));
  }

  private ResultActions liberar(String vaga) throws Exception {
    return mockMvc.perform(delete("/api/v1/vagas/{id}/ocupacao", vaga).with(jwt()));
  }

  private void esperarOcupacao(int vaga, long veiculo, Instant entrada) throws Exception {
    listar()
        .andExpect(jsonPath("$[" + (vaga - 1) + "].veiculo.id").value(veiculo))
        .andExpect(jsonPath("$[" + (vaga - 1) + "].ocupadaDesde").value(entrada.toString()));
  }

  private void esperarLivre(int vaga) throws Exception {
    listar()
        .andExpect(jsonPath("$[" + (vaga - 1) + "].veiculo").value(nullValue()))
        .andExpect(jsonPath("$[" + (vaga - 1) + "].ocupadaDesde").value(nullValue()));
  }

  private void liberarTudo() {
    jdbcTemplate.update("UPDATE vagas SET veiculo_id = NULL, ocupada_em = NULL");
  }

  private int ocupadas() {
    return jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM vagas WHERE veiculo_id IS NOT NULL", Integer.class);
  }

  private Long veiculoNaVaga(int vaga) {
    return jdbcTemplate.queryForObject(
        "SELECT veiculo_id FROM vagas WHERE id = ?", Long.class, vaga);
  }

  private long inserirVeiculo(long clienteId, String placa, String modelo) {
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca, ano) VALUES (?, ?, ?, 'Marca',"
            + " 2015)",
        clienteId,
        placa,
        modelo);
    return jdbcTemplate.queryForObject(
        "SELECT id FROM veiculos WHERE placa = ?", Long.class, placa);
  }
}
