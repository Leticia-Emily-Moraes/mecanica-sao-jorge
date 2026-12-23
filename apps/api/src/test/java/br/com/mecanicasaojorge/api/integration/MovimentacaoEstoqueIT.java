package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * POST e GET /api/v1/pecas/{id}/movimentacoes contra MySQL 8.4 real, com todas as migrations pelo
 * Flyway (F16, US-CAT-26 a US-CAT-45). Dados fictícios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
@ExtendWith(OutputCaptureExtension.class)
class MovimentacaoEstoqueIT {

  private static final String NOME_USUARIO = "Ana Ficticia Souza";
  private static final String EMAIL_USUARIO = "ana.ficticia@oficina.test";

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
  @Autowired private DataSource dataSource;

  private long pecaId;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM movimentacoes_estoque");
    jdbcTemplate.update("DELETE FROM pecas");
    jdbcTemplate.update("DELETE FROM usuarios");
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES (3, ?, ?, 'x', "
            + "'FUNCIONARIO')",
        NOME_USUARIO,
        EMAIL_USUARIO);
    pecaId = inserirPeca("Filtro de óleo", "FO-100", 10, 5);
  }

  // US-CAT-26
  @Test
  void shouldReturn201AndSumBalanceWhenEntryIsValid() throws Exception {
    registrar(pecaId, corpo("ENTRADA", "5", "Compra de reposição"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.tipo").value("ENTRADA"))
        .andExpect(jsonPath("$.quantidade").value(5))
        .andExpect(jsonPath("$.quantidadeAnterior").value(10))
        .andExpect(jsonPath("$.quantidadePosterior").value(15))
        .andExpect(jsonPath("$.motivo").value("Compra de reposição"))
        .andExpect(jsonPath("$.usuario.id").value(3))
        .andExpect(jsonPath("$.usuario.nome").value(NOME_USUARIO))
        .andExpect(jsonPath("$.usuario.email").doesNotExist());

    assertThat(saldo(pecaId)).isEqualTo(15);
    historico(pecaId, "")
        .andExpect(jsonPath("$.itens[0].quantidadeAnterior").value(10))
        .andExpect(jsonPath("$.itens[0].quantidadePosterior").value(15));
  }

  // US-CAT-27
  @Test
  void shouldReturn201AndSubtractBalanceWhenExitHasEnoughStock() throws Exception {
    registrar(pecaId, corpo("SAIDA", "4", "Venda no balcão"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.quantidade").value(-4))
        .andExpect(jsonPath("$.quantidadeAnterior").value(10))
        .andExpect(jsonPath("$.quantidadePosterior").value(6));

    assertThat(saldo(pecaId)).isEqualTo(6);
  }

  // US-CAT-28
  @Test
  void shouldReturn400AndKeepBalanceWhenExitExceedsStock() throws Exception {
    long pobre = inserirPeca("Vela", "VE-1", 3, 1);

    registrar(pobre, corpo("SAIDA", "4", "Venda"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("ESTOQUE_INSUFICIENTE"))
        .andExpect(jsonPath("$.erros[0].campo").value("quantidade"))
        .andExpect(jsonPath("$.erros[0].chave").value("movimentacao.form.quantidade.insuficiente"));

    assertThat(saldo(pobre)).isEqualTo(3);
    assertThat(contarMovimentacoes(pobre)).isZero();
  }

  // US-CAT-29
  @Test
  void shouldSetExactBalanceWhenAdjustIsValid() throws Exception {
    registrar(pecaId, corpo("AJUSTE", "7", "Contagem física"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.quantidade").value(-3))
        .andExpect(jsonPath("$.quantidadeAnterior").value(10))
        .andExpect(jsonPath("$.quantidadePosterior").value(7));

    assertThat(saldo(pecaId)).isEqualTo(7);
  }

  // US-CAT-30
  @ParameterizedTest
  @ValueSource(strings = {"null", "\"\"", "\"     \""})
  void shouldReturn400AndKeepBalanceWhenReasonIsMissingOrBlank(String motivo) throws Exception {
    registrar(pecaId, "{\"tipo\": \"ENTRADA\", \"quantidade\": 1, \"motivo\": " + motivo + "}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value("motivo"));

    assertThat(saldo(pecaId)).isEqualTo(10);
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  @Test
  void shouldReturn400WhenReasonIsAbsent() throws Exception {
    registrar(pecaId, "{\"tipo\": \"ENTRADA\", \"quantidade\": 1}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("motivo"));

    assertThat(saldo(pecaId)).isEqualTo(10);
  }

  @Test
  void shouldAcceptReasonOf255AndRejectOf256CharactersTrimmingEnds() throws Exception {
    registrar(pecaId, corpo("ENTRADA", "1", " " + "a".repeat(255) + " "))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.motivo").value("a".repeat(255)));
    registrar(pecaId, corpo("ENTRADA", "1", "a".repeat(256)))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("motivo"));

    assertThat(saldo(pecaId)).isEqualTo(11);
  }

  // US-CAT-31
  @Test
  void shouldFlagLowStockInPecaListAfterExitReachesMinimum() throws Exception {
    jdbcTemplate.update("UPDATE pecas SET quantidade_estoque = 8 WHERE id = ?", pecaId);
    listarPecas().andExpect(jsonPath("$.itens[0].estoqueBaixo").value(false));

    registrar(pecaId, corpo("SAIDA", "3", "Venda")).andExpect(status().isCreated());

    listarPecas()
        .andExpect(jsonPath("$.itens[0].quantidadeEstoque").value(5))
        .andExpect(jsonPath("$.itens[0].estoqueBaixo").value(true));
  }

  // US-CAT-31 (caso oposto): minimo 5, quantidade 10, saida de 3 deixa 7 e nao mostra o indicador.
  @Test
  void shouldNotFlagLowStockInPecaListWhenExitKeepsQuantityAboveMinimum() throws Exception {
    listarPecas().andExpect(jsonPath("$.itens[0].estoqueBaixo").value(false));

    registrar(pecaId, corpo("SAIDA", "3", "Venda")).andExpect(status().isCreated());

    listarPecas()
        .andExpect(jsonPath("$.itens[0].quantidadeEstoque").value(7))
        .andExpect(jsonPath("$.itens[0].estoqueMinimo").value(5))
        .andExpect(jsonPath("$.itens[0].estoqueBaixo").value(false));
  }

  // US-CAT-33
  @Test
  void shouldZeroBalanceWhenExitEqualsStock() throws Exception {
    registrar(pecaId, corpo("SAIDA", "10", "Venda total")).andExpect(status().isCreated());

    assertThat(saldo(pecaId)).isZero();
  }

  // US-CAT-34
  @Test
  void shouldZeroBalanceWhenAdjustCountIsZero() throws Exception {
    registrar(pecaId, corpo("AJUSTE", "0", "Perda total"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.quantidade").value(-10));

    assertThat(saldo(pecaId)).isZero();
  }

  // US-CAT-35
  @ParameterizedTest
  @ValueSource(strings = {"-1", "10"})
  void shouldReturn400WhenAdjustIsNegativeOrEqualsBalance(String quantidade) throws Exception {
    registrar(pecaId, corpo("AJUSTE", quantidade, "Contagem"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value("quantidade"));

    assertThat(saldo(pecaId)).isEqualTo(10);
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  // US-CAT-36
  @ParameterizedTest
  @ValueSource(strings = {"0", "-2", "null", "\"3\""})
  void shouldReturn400WhenEntryOrExitQuantityIsInvalid(String quantidade) throws Exception {
    for (String tipo : List.of("ENTRADA", "SAIDA")) {
      registrar(pecaId, corpo(tipo, quantidade, "Teste"))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
          .andExpect(jsonPath("$.erros[0].campo").value("quantidade"));
    }

    assertThat(saldo(pecaId)).isEqualTo(10);
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  @Test
  void shouldReturn400WhenQuantityIsDecimal() throws Exception {
    registrar(pecaId, corpo("ENTRADA", "1.5", "Teste"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("quantidade"));

    assertThat(saldo(pecaId)).isEqualTo(10);
  }

  // US-CAT-37
  @Test
  void shouldReturn400WhenTypeIsMissingOrUnknown() throws Exception {
    registrar(pecaId, "{\"quantidade\": 1, \"motivo\": \"x\"}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("tipo"));
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  // US-EST-06 (critério 25): tipo fora do enum responde 400 com campo e chave.
  @ParameterizedTest
  @ValueSource(strings = {"\"TRANSFERENCIA\"", "\"saida\"", "0", "{}", "[]", "null", "\"\""})
  void shouldReturn400WithTypeFieldAndKeyWhenTypeIsOutsideEnum(String tipo) throws Exception {
    registrar(pecaId, corpo(tipo, "1", "x"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value("tipo"))
        .andExpect(jsonPath("$.erros[0].chave").value("movimentacao.form.tipo.obrigatorio"));

    assertThat(saldo(pecaId)).isEqualTo(10);
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  // US-EST-08 (critério 27): usuarioId do corpo é ignorado; vale o sub do token.
  @Test
  void shouldStoreTokenUserAndIgnoreUsuarioIdFromBody() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES (4, 'Outra Pessoa', "
            + "'outra@oficina.test', 'x', 'FUNCIONARIO')");
    String corpo =
        "{\"tipo\": \"ENTRADA\", \"quantidade\": 1, \"motivo\": \"x\", \"usuarioId\": 4,"
            + " \"usuario\": {\"id\": 4}}";

    registrar(pecaId, corpo)
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.usuario.id").value(3));

    Long gravado =
        jdbcTemplate.queryForObject(
            "SELECT usuario_id FROM movimentacoes_estoque WHERE peca_id = ?", Long.class, pecaId);
    assertThat(gravado).isEqualTo(3L);
  }

  // US-CAT-38
  @Test
  void shouldReturn404WhenPecaDoesNotExist() throws Exception {
    registrar(999_999L, corpo("ENTRADA", "1", "x"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("PECA_NAO_ENCONTRADA"));
    historico(999_999L, "")
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.codigo").value("PECA_NAO_ENCONTRADA"));
  }

  // US-CAT-39
  @Test
  void shouldReturn401AndWriteNothingWhenTokenIsMissingOrInvalid() throws Exception {
    String url = "/api/v1/pecas/" + pecaId + "/movimentacoes";
    mockMvc
        .perform(
            post(url).contentType(MediaType.APPLICATION_JSON).content(corpo("ENTRADA", "1", "x")))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(
            post(url)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo("ENTRADA", "1", "x"))
                .header("Authorization", "Bearer token.invalido.aqui"))
        .andExpect(status().isUnauthorized());
    mockMvc.perform(get(url)).andExpect(status().isUnauthorized());
    mockMvc
        .perform(get(url).header("Authorization", "Bearer token.invalido.aqui"))
        .andExpect(status().isUnauthorized());

    assertThat(saldo(pecaId)).isEqualTo(10);
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  // US-CAT-40: usuario do token inexistente faz o INSERT da movimentacao falhar na FK.
  @Test
  void shouldRollBackBalanceWhenMovementInsertFails() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/pecas/" + pecaId + "/movimentacoes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo("ENTRADA", "5", "Falha"))
                .with(jwt().jwt(j -> j.subject("999"))))
        .andExpect(status().isInternalServerError());

    assertThat(saldo(pecaId)).isEqualTo(10);
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  // US-CAT-41
  @Test
  void shouldAcceptOnlyOneOfTwoSimultaneousExitsOf8OnStockOf10AndNeverGoNegative()
      throws Exception {
    long peca5 = inserirPeca("Correia", "CO-10", 10, 1);
    ExecutorService pool = Executors.newFixedThreadPool(2);
    CountDownLatch largada = new CountDownLatch(1);
    List<Future<Integer>> resultados = new ArrayList<>();
    for (int i = 0; i < 2; i++) {
      Callable<Integer> tarefa =
          () -> {
            largada.await();
            return registrar(peca5, corpo("SAIDA", "8", "Corrida"))
                .andReturn()
                .getResponse()
                .getStatus();
          };
      resultados.add(pool.submit(tarefa));
    }
    largada.countDown();
    List<Integer> status = new ArrayList<>();
    for (Future<Integer> resultado : resultados) {
      status.add(resultado.get());
    }
    pool.shutdown();

    assertThat(status).containsExactlyInAnyOrder(201, 400);
    assertThat(saldo(peca5)).isEqualTo(2);
    assertThat(contarMovimentacoes(peca5)).isEqualTo(1);
  }

  // US-CAT-41b: outra transacao segura a linha da peca ate a espera de lock esgotar (erro 1205).
  @Test
  void shouldReturn409GravacaoSimultaneaAndWriteNothingWhenRowLockTimesOut() throws Exception {
    try (Connection segurando = dataSource.getConnection()) {
      segurando.setAutoCommit(false);
      try (PreparedStatement trava =
          segurando.prepareStatement("SELECT id FROM pecas WHERE id = ? FOR UPDATE")) {
        trava.setLong(1, pecaId);
        trava.executeQuery();

        registrar(pecaId, corpo("SAIDA", "2", "Venda"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.codigo").value("GRAVACAO_SIMULTANEA"));
      } finally {
        segurando.rollback();
      }
    }

    assertThat(saldo(pecaId)).isEqualTo(10);
    assertThat(contarMovimentacoes(pecaId)).isZero();
  }

  // US-CAT-42
  @Test
  void shouldListMovementsFromNewestToOldestAndEmptyListWhenNone() throws Exception {
    historico(pecaId, "")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens.length()").value(0))
        .andExpect(jsonPath("$.totalItens").value(0));

    registrar(pecaId, corpo("ENTRADA", "5", "Primeira")).andExpect(status().isCreated());
    registrar(pecaId, corpo("SAIDA", "2", "Segunda")).andExpect(status().isCreated());
    registrar(pecaId, corpo("AJUSTE", "20", "Terceira")).andExpect(status().isCreated());

    historico(pecaId, "")
        .andExpect(jsonPath("$.itens.length()").value(3))
        .andExpect(jsonPath("$.itens[0].motivo").value("Terceira"))
        .andExpect(jsonPath("$.itens[1].motivo").value("Segunda"))
        .andExpect(jsonPath("$.itens[2].motivo").value("Primeira"))
        .andExpect(jsonPath("$.itens[0].tipo").value("AJUSTE"))
        .andExpect(jsonPath("$.itens[0].criadoEm").value(org.hamcrest.Matchers.endsWith("Z")))
        .andExpect(jsonPath("$.itens[0].usuario.id").value(3))
        .andExpect(jsonPath("$.itens[0].usuario.nome").value(NOME_USUARIO))
        .andExpect(content().string(not(containsString(EMAIL_USUARIO))));
  }

  // US-CAT-43
  @Test
  void shouldPaginateWith20ByDefaultAndReject400WhenSizeExceeds100() throws Exception {
    for (int i = 0; i < 25; i++) {
      jdbcTemplate.update(
          "INSERT INTO movimentacoes_estoque (peca_id, usuario_id, tipo, quantidade, "
              + "quantidade_anterior, quantidade_posterior, data_movimento, motivo) "
              + "VALUES (?, 3, 'ENTRADA', 1, ?, ?, NOW(), 'Lote')",
          pecaId,
          i,
          i + 1);
    }

    historico(pecaId, "")
        .andExpect(jsonPath("$.itens.length()").value(20))
        .andExpect(jsonPath("$.totalItens").value(25))
        .andExpect(jsonPath("$.totalPaginas").value(2));
    historico(pecaId, "?page=1")
        .andExpect(jsonPath("$.itens.length()").value(5))
        .andExpect(jsonPath("$.itens[0].quantidadePosterior").value(5));
    historico(pecaId, "?size=101")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("PARAMETRO_INVALIDO"));
  }

  // US-CAT-44
  @Test
  void shouldReturn405WhenMethodChangesHistory() throws Exception {
    String url = "/api/v1/pecas/" + pecaId + "/movimentacoes";
    registrar(pecaId, corpo("ENTRADA", "1", "x")).andExpect(status().isCreated());

    for (var requisicao :
        List.of(
            put(url).contentType(MediaType.APPLICATION_JSON).content("{}"),
            patch(url).contentType(MediaType.APPLICATION_JSON).content("{}"),
            delete(url))) {
      mockMvc
          .perform(requisicao.with(token()))
          .andExpect(status().isMethodNotAllowed())
          .andExpect(jsonPath("$.codigo").value("METODO_NAO_PERMITIDO"));
    }

    assertThat(contarMovimentacoes(pecaId)).isEqualTo(1);
  }

  // US-CAT-45
  @Test
  void shouldNotWriteUserNameOrEmailToLogs(CapturedOutput saida) throws Exception {
    registrar(pecaId, corpo("SAIDA", "2", "Venda")).andExpect(status().isCreated());
    historico(pecaId, "").andExpect(status().isOk());

    assertThat(saida.getAll()).doesNotContain(NOME_USUARIO).doesNotContain(EMAIL_USUARIO);
  }

  // US-CAT-45: caminhos de erro 400, 401, 404, 409 e o 500 da falha de gravacao.
  @Test
  void shouldNotWriteUserNameOrEmailToLogsOnErrorPaths(CapturedOutput saida) throws Exception {
    registrar(pecaId, corpo("SAIDA", "50", "Venda")).andExpect(status().isBadRequest());
    registrar(pecaId, corpo("AJUSTE", "10", "Contagem")).andExpect(status().isBadRequest());
    registrar(999_999L, corpo("ENTRADA", "1", "x")).andExpect(status().isNotFound());
    historico(999_999L, "").andExpect(status().isNotFound());
    mockMvc
        .perform(
            post("/api/v1/pecas/" + pecaId + "/movimentacoes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo("ENTRADA", "5", "Falha"))
                .with(jwt().jwt(j -> j.subject("abc"))))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(
            post("/api/v1/pecas/" + pecaId + "/movimentacoes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo("ENTRADA", "5", "Falha"))
                .with(jwt().jwt(j -> j.subject("999"))))
        .andExpect(status().isInternalServerError());
    try (Connection segurando = dataSource.getConnection()) {
      segurando.setAutoCommit(false);
      try (PreparedStatement trava =
          segurando.prepareStatement("SELECT id FROM pecas WHERE id = ? FOR UPDATE")) {
        trava.setLong(1, pecaId);
        trava.executeQuery();
        registrar(pecaId, corpo("SAIDA", "2", "Venda")).andExpect(status().isConflict());
      } finally {
        segurando.rollback();
      }
    }

    assertThat(saida.getAll()).doesNotContain(NOME_USUARIO).doesNotContain(EMAIL_USUARIO);
  }

  private ResultActions registrar(long id, String corpo) throws Exception {
    return mockMvc.perform(
        post("/api/v1/pecas/" + id + "/movimentacoes")
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo)
            .with(token()));
  }

  private ResultActions historico(long id, String query) throws Exception {
    return mockMvc.perform(get("/api/v1/pecas/" + id + "/movimentacoes" + query).with(token()));
  }

  private ResultActions listarPecas() throws Exception {
    return mockMvc.perform(get("/api/v1/pecas").with(token())).andExpect(status().isOk());
  }

  private static RequestPostProcessor token() {
    return jwt().jwt(j -> j.subject("3"));
  }

  private static String corpo(String tipo, String quantidade, String motivo) {
    String tipoJson = tipo.startsWith("\"") ? tipo : "\"" + tipo + "\"";
    return "{\"tipo\": %s, \"quantidade\": %s, \"motivo\": \"%s\"}"
        .formatted(tipoJson, quantidade, motivo);
  }

  private int saldo(long id) {
    return jdbcTemplate.queryForObject(
        "SELECT quantidade_estoque FROM pecas WHERE id = ?", Integer.class, id);
  }

  private int contarMovimentacoes(long id) {
    return jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM movimentacoes_estoque WHERE peca_id = ?", Integer.class, id);
  }

  private long inserirPeca(String nome, String codigo, int quantidade, int minimo) {
    jdbcTemplate.update(
        "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, estoque_minimo, "
            + "ativo) VALUES (?, ?, 10.00, 20.00, ?, ?, TRUE)",
        nome,
        codigo,
        quantidade,
        minimo);
    return jdbcTemplate.queryForObject("SELECT id FROM pecas WHERE codigo = ?", Long.class, codigo);
  }
}
