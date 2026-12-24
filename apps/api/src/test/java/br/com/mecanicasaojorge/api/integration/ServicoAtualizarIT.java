package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * PUT /api/v1/servicos/{id} contra MySQL 8.4 real (F12, US-SRV-09 e US-SRV-10). Um caso de
 * validacao por campo, conferindo que a linha no banco nao muda.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoAtualizarIT {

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

  private long idTroca;
  private long idAlinhamento;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM ordens_servico_servicos");
    jdbcTemplate.update("DELETE FROM ordens_servico");
    jdbcTemplate.update("DELETE FROM veiculos");
    jdbcTemplate.update("DELETE FROM clientes");
    jdbcTemplate.update("DELETE FROM servicos");
    idTroca = inserir("Troca de óleo", "60.00", "1.50");
    idAlinhamento = inserir("Alinhamento", "80.00", "1.00");
  }

  @Test
  void shouldReturn200WithUpdatedDataWhenServiceExists() throws Exception {
    enviar(idTroca, json("  Troca de óleo e filtro ", "75.50", "2.0", "true"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(idTroca))
        .andExpect(jsonPath("$.nome").value("Troca de óleo e filtro"))
        .andExpect(jsonPath("$.valorPadraoMaoObra").value(75.5))
        .andExpect(jsonPath("$.tempoEstimadoHoras").value(2.0))
        .andExpect(jsonPath("$.ativo").value(true));

    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT nome FROM servicos WHERE id = ?", String.class, idTroca))
        .isEqualTo("Troca de óleo e filtro");
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT valor_padrao_mao_obra FROM servicos WHERE id = ?",
                java.math.BigDecimal.class,
                idTroca))
        .isEqualByComparingTo("75.50");
  }

  @Test
  void shouldReturn404ServicoNaoEncontradoWhenIdDoesNotExistAndExistingOneStillWorks()
      throws Exception {
    enviar(999_999L, json("Qualquer", "10.00", "1.0", "true"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NAO_ENCONTRADO"));
    enviar(idTroca, json("Troca de óleo", "60.00", "1.5", "true")).andExpect(status().isOk());
  }

  @Test
  void shouldHideServiceFromActiveFilterButKeepItWithoutFilterWhenInactivated() throws Exception {
    enviar(idTroca, json("Troca de óleo", "60.00", "1.5", "false"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ativo").value(false));

    mockMvc
        .perform(get("/api/v1/servicos").param("ativo", "true").with(token()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItens").value(1))
        .andExpect(jsonPath("$.itens[0].nome").value("Alinhamento"));
    mockMvc
        .perform(get("/api/v1/servicos").with(token()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalItens").value(2));
    assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM servicos", Long.class))
        .isEqualTo(2L);
  }

  @Test
  void shouldReturn409AndKeepRowWhenNameBelongsToAnotherService() throws Exception {
    enviar(idTroca, json("alinhamento", "60.00", "1.5", "true"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NOME_DUPLICADO"))
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT nome FROM servicos WHERE id = ?", String.class, idTroca))
        .isEqualTo("Troca de óleo");
  }

  @Test
  void shouldReturn409WhenNameDiffersOnlyByAccent() throws Exception {
    enviar(idAlinhamento, json("Troca de oleo", "80.00", "1.0", "true"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NOME_DUPLICADO"));
    assertThat(nomeNoBanco(idAlinhamento)).isEqualTo("Alinhamento");
  }

  @Test
  void shouldReturn409WhenNameDiffersOnlyByCaseAndSurroundingSpaces() throws Exception {
    enviar(idAlinhamento, json("  troca de ÓLEO ", "80.00", "1.0", "true"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NOME_DUPLICADO"))
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));
    assertThat(nomeNoBanco(idAlinhamento)).isEqualTo("Alinhamento");
  }

  @Test
  void shouldReturn409AndKeepRowWhenNameBelongsToInactiveService() throws Exception {
    jdbcTemplate.update("UPDATE servicos SET ativo = FALSE WHERE id = ?", idTroca);

    enviar(idAlinhamento, json("Troca de óleo", "80.00", "1.0", "true"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NOME_DUPLICADO"))
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));
    assertThat(nomeNoBanco(idAlinhamento)).isEqualTo("Alinhamento");
  }

  @Test
  void shouldReturn200WhenReactivatingServiceKeepingItsName() throws Exception {
    jdbcTemplate.update("UPDATE servicos SET ativo = FALSE WHERE id = ?", idTroca);

    enviar(idTroca, json("Troca de óleo", "60.00", "1.5", "true"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.nome").value("Troca de óleo"))
        .andExpect(jsonPath("$.ativo").value(true));
  }

  @Test
  void shouldKeepOwnNameTrimmedAndChangeValueWhenSavingSameServiceWithSameName() throws Exception {
    enviar(idTroca, json("  Troca de óleo  ", "99.90", "1.5", "true"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.nome").value("Troca de óleo"))
        .andExpect(jsonPath("$.valorPadraoMaoObra").value(99.9));
    assertThat(nomeNoBanco(idTroca)).isEqualTo("Troca de óleo");
  }

  @Test
  void shouldKeepFrozenOsItemUntouchedWhenServiceIsInactivatedAndDefaultValueChanges()
      throws Exception {
    long ordem = semearOrdem();
    jdbcTemplate.update(
        "INSERT INTO ordens_servico_servicos (ordem_id, servico_id, valor_cobrado, quantidade) "
            + "VALUES (?, ?, 55.00, 2)",
        ordem,
        idTroca);

    enviar(idTroca, json("Troca de óleo", "999.00", "1.5", "false"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ativo").value(false))
        .andExpect(jsonPath("$.valorPadraoMaoObra").value(999.0));

    java.util.Map<String, Object> item =
        jdbcTemplate.queryForMap(
            "SELECT servico_id, valor_cobrado, quantidade, subtotal "
                + "FROM ordens_servico_servicos WHERE ordem_id = ?",
            ordem);
    assertThat(((Number) item.get("servico_id")).longValue()).isEqualTo(idTroca);
    assertThat((java.math.BigDecimal) item.get("valor_cobrado")).isEqualByComparingTo("55.00");
    assertThat(((Number) item.get("quantidade")).intValue()).isEqualTo(2);
    assertThat((java.math.BigDecimal) item.get("subtotal")).isEqualByComparingTo("110.00");
  }

  @Test
  void shouldAcceptOnlyOneWhenTwoServicesAreRenamedToTheSameNameSimultaneously() throws Exception {
    var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
    var largada = new java.util.concurrent.CountDownLatch(1);
    try {
      java.util.List<java.util.concurrent.Future<Integer>> resultados =
          java.util.List.of(
              pool.submit(() -> statusAposLargada(largada, idTroca)),
              pool.submit(() -> statusAposLargada(largada, idAlinhamento)));
      largada.countDown();
      java.util.List<Integer> codigos = new java.util.ArrayList<>();
      for (var resultado : resultados) {
        codigos.add(resultado.get(30, java.util.concurrent.TimeUnit.SECONDS));
      }
      assertThat(codigos).containsExactlyInAnyOrder(200, 409);
    } finally {
      pool.shutdownNow();
    }
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM servicos WHERE nome = 'Balanceamento'", Long.class))
        .isEqualTo(1L);
  }

  private int statusAposLargada(java.util.concurrent.CountDownLatch largada, long id)
      throws Exception {
    largada.await();
    return enviar(id, json("Balanceamento", "50.00", "1.0", "true"))
        .andReturn()
        .getResponse()
        .getStatus();
  }

  private String nomeNoBanco(long id) {
    return jdbcTemplate.queryForObject("SELECT nome FROM servicos WHERE id = ?", String.class, id);
  }

  private long semearOrdem() {
    jdbcTemplate.update("INSERT INTO clientes (nome) VALUES ('Cliente IT')");
    long cliente = jdbcTemplate.queryForObject("SELECT MAX(id) FROM clientes", Long.class);
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca) VALUES (?, 'ABC1D23', 'Gol', 'VW')",
        cliente);
    long veiculo = jdbcTemplate.queryForObject("SELECT MAX(id) FROM veiculos", Long.class);
    jdbcTemplate.update(
        "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, 'ABERTA')",
        cliente,
        veiculo);
    return jdbcTemplate.queryForObject("SELECT MAX(id) FROM ordens_servico", Long.class);
  }

  @Test
  void shouldReturn401WhenTokenIsMissing() throws Exception {
    mockMvc
        .perform(
            put("/api/v1/servicos/" + idTroca)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("X", "1.00", "1.0", "true")))
        .andExpect(status().isUnauthorized());
  }

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "'   '|60.00|1.5|true|nome|servico.form.nome.obrigatorio",
        "Novo|-1.00|1.5|true|valorPadraoMaoObra|servico.form.valorPadraoMaoObra.invalido",
        "Novo|60.00|0|true|tempoEstimadoHoras|servico.form.tempoEstimadoHoras.invalido",
        "Novo|60.00|-1|true|tempoEstimadoHoras|servico.form.tempoEstimadoHoras.invalido",
        "Novo|60.00|1.5|null|ativo|servico.form.ativo.obrigatorio"
      })
  void shouldReturn400WithFieldKeyAndLeaveRowUnchangedWhenFieldIsInvalid(
      String nome, String valor, String tempo, String ativo, String campo, String chave)
      throws Exception {
    enviar(idTroca, json(nome, valor, tempo, ativo))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value(campo))
        .andExpect(jsonPath("$.erros[0].chave").value(chave));
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT nome FROM servicos WHERE id = ?", String.class, idTroca))
        .isEqualTo("Troca de óleo");
  }

  private ResultActions enviar(long id, String corpo) throws Exception {
    return mockMvc.perform(
        put("/api/v1/servicos/" + id)
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo)
            .with(token()));
  }

  private static org.springframework.test.web.servlet.request.RequestPostProcessor token() {
    return jwt().jwt(j -> j.subject("3"));
  }

  private long inserir(String nome, String valor, String tempo) {
    jdbcTemplate.update(
        "INSERT INTO servicos (nome, valor_padrao_mao_obra, tempo_estimado_horas, ativo) "
            + "VALUES (?, ?, ?, TRUE)",
        nome,
        valor,
        tempo);
    return jdbcTemplate.queryForObject("SELECT id FROM servicos WHERE nome = ?", Long.class, nome);
  }

  private static String json(String nome, String valor, String tempo, String ativo) {
    return """
        {"nome": "%s", "valorPadraoMaoObra": %s, "tempoEstimadoHoras": %s, "ativo": %s}"""
        .formatted(nome, valor, tempo, ativo);
  }
}
