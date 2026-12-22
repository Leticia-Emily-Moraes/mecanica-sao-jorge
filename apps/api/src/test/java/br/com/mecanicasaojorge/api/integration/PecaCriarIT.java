package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import br.com.mecanicasaojorge.api.repository.MovimentacaoEstoqueRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * POST /api/v1/pecas de ponta a ponta contra MySQL 8.4 real, com todas as migrations aplicadas pelo
 * Flyway e {@code ddl-auto: validate} (F14, US-CAT-18 a US-CAT-21; ADR-049 e ADR-050).
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class PecaCriarIT {

  private static final String URL = "/api/v1/pecas";
  private static final long USUARIO_ID = 3L;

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
  @Autowired private PlatformTransactionManager transactionManager;
  @PersistenceContext private EntityManager entityManager;
  @MockitoSpyBean private MovimentacaoEstoqueRepository movimentacaoRepository;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM movimentacoes_estoque");
    jdbcTemplate.update("DELETE FROM pecas");
    jdbcTemplate.update("DELETE FROM usuarios");
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) "
            + "VALUES (?, 'Teste', 'it@oficina.test', 'x', 'FUNCIONARIO')",
        USUARIO_ID);
  }

  // US-CAT-18 e US-CAT-18c

  @Test
  void shouldReturn201WithLocationAndBalanceAndInitialEntryAndBeFoundByListing() throws Exception {
    MvcResult resultado =
        enviar(json("Filtro de óleo", "FO-100", "18.50", "25.00", "10", "5"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.nome").value("Filtro de óleo"))
            .andExpect(jsonPath("$.codigo").value("FO-100"))
            .andExpect(jsonPath("$.custo").value(18.5))
            .andExpect(jsonPath("$.precoVenda").value(25.0))
            .andExpect(jsonPath("$.quantidadeEstoque").value(10))
            .andExpect(jsonPath("$.estoqueMinimo").value(5))
            .andExpect(jsonPath("$.ativo").value(true))
            .andExpect(jsonPath("$.estoqueBaixo").value(false))
            .andReturn();

    long id = idDe(resultado);
    assertThat(resultado.getResponse().getHeader(HttpHeaders.LOCATION)).isEqualTo(URL + "/" + id);
    assertThat(estoqueNoBanco(id)).isEqualTo(10);

    List<Map<String, Object>> movimentos =
        jdbcTemplate.queryForList(
            "SELECT tipo, quantidade, motivo, usuario_id, ordem_id, data_movimento "
                + "FROM movimentacoes_estoque WHERE peca_id = ?",
            id);
    assertThat(movimentos).hasSize(1);
    Map<String, Object> mov = movimentos.get(0);
    assertThat(mov.get("tipo")).isEqualTo("ENTRADA");
    assertThat(mov.get("quantidade")).isEqualTo(10);
    assertThat(mov.get("motivo")).isEqualTo("Estoque inicial");
    assertThat(((Number) mov.get("usuario_id")).longValue()).isEqualTo(USUARIO_ID);
    assertThat(mov.get("ordem_id")).isNull();
    assertThat(mov.get("data_movimento")).isNotNull();
    assertThat(somaMovimentos(id)).isEqualTo(estoqueNoBanco(id));

    mockMvc
        .perform(get(URL).param("q", "FO-100").with(jwt().jwt(j -> j.subject("3"))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens[*].id").value(hasItem((int) id)));
  }

  // US-CAT-18a

  @Test
  void shouldReturn201WithZeroBalanceAndNoMovementWhenZerosAreSent() throws Exception {
    MvcResult resultado =
        enviar(json("Filtro", "FO-0", "1.00", "1.00", "0", "0"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.quantidadeEstoque").value(0))
            .andExpect(jsonPath("$.estoqueMinimo").value(0))
            .andReturn();

    assertThat(estoqueNoBanco(idDe(resultado))).isZero();
    assertThat(totalMovimentos()).isZero();
  }

  // US-CAT-18b

  @Test
  void shouldStoreCodeTrimmedKeepingTypedCase() throws Exception {
    enviar(json("Filtro", "  abc01  ", "1.00", "1.00", "0", "0"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.codigo").value("abc01"));

    assertThat(jdbcTemplate.queryForObject("SELECT codigo FROM pecas", String.class))
        .isEqualTo("abc01");
  }

  @Test
  void shouldAcceptSalePriceBelowCost() throws Exception {
    enviar(json("Filtro", "FO-9", "50.00", "10.00", "0", "0")).andExpect(status().isCreated());
  }

  @Test
  void shouldIgnoreIdActiveAndBalanceSentInBody() throws Exception {
    enviar(
            "{\"nome\":\"Filtro\",\"codigo\":\"FO-1\",\"custo\":1.00,\"precoVenda\":1.00,"
                + "\"quantidadeInicial\":4,\"estoqueMinimo\":0,\"ativo\":false,\"id\":999,"
                + "\"quantidadeEstoque\":500,\"usuarioId\":77}")
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.ativo").value(true))
        .andExpect(jsonPath("$.quantidadeEstoque").value(4))
        .andExpect(jsonPath("$.id").value(org.hamcrest.Matchers.not(999)));

    assertThat(
            jdbcTemplate.queryForObject("SELECT usuario_id FROM movimentacoes_estoque", Long.class))
        .isEqualTo(USUARIO_ID);
  }

  // US-CAT-18d

  @Test
  void shouldRollBackPecaAndMovementWhenMovementFails() throws Exception {
    doThrow(new IllegalStateException("falha forcada"))
        .when(movimentacaoRepository)
        .save(any(MovimentacaoEstoque.class));

    enviar(json("Filtro", "FO-ROLL", "1.00", "1.00", "10", "0"))
        .andExpect(status().isInternalServerError());

    assertThat(totalPecas()).isZero();
    assertThat(totalMovimentos()).isZero();
  }

  // US-CAT-19

  @ParameterizedTest
  @CsvSource({"ABC01, abc01", "ABC01, '  abc01  '", "abc01, ABC01", "ABC01, ABC01\t"})
  void shouldReturn409WithFieldAndCodeAndCreateNothingWhenCodeIsEquivalent(
      String existente, String novo) throws Exception {
    enviar(json("Filtro", existente, "1.00", "1.00", "3", "0")).andExpect(status().isCreated());

    MvcResult conflito =
        enviar(json("Outro", novo, "2.00", "2.00", "7", "0"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.codigo").value("PECA_CODIGO_DUPLICADO"))
            .andExpect(jsonPath("$.mensagem").value("Codigo de peca ja cadastrado"))
            .andExpect(jsonPath("$.erros[0].campo").value("codigo"))
            .andExpect(jsonPath("$.erros[0].chave").value("peca.form.codigo.duplicado"))
            .andExpect(jsonPath("$.status").value(409))
            .andExpect(jsonPath("$.path").value(URL))
            .andReturn();

    assertThat(conflito.getResponse().getContentAsString()).doesNotContain(novo.trim());
    assertThat(conflito.getResponse().getHeader(HttpHeaders.LOCATION)).isNull();
    assertThat(totalPecas()).isEqualTo(1);
    assertThat(totalMovimentos()).isEqualTo(1);
  }

  @Test
  void shouldReturn409WhenEquivalentCodeBelongsToInactivePeca() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, estoque_minimo, "
            + "ativo) VALUES ('Antiga', 'ABC01', 1.00, 1.00, 0, 0, FALSE)");

    enviar(json("Filtro", "abc01", "1.00", "1.00", "0", "0"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("PECA_CODIGO_DUPLICADO"));

    assertThat(totalPecas()).isEqualTo(1);
  }

  // US-CAT-19a

  @Test
  void shouldCreateExactlyOnePecaAndOneMovementWhenTwoRequestsRunConcurrently() throws Exception {
    ExecutorService pool = Executors.newFixedThreadPool(2);
    try {
      CyclicBarrier largada = new CyclicBarrier(2);
      List<Callable<Integer>> tarefas = new ArrayList<>();
      for (String codigo : new String[] {"CC-1", "cc-1"}) {
        String corpo = json("Filtro", codigo, "1.00", "1.00", "10", "0");
        tarefas.add(
            () -> {
              largada.await();
              return enviar(corpo).andReturn().getResponse().getStatus();
            });
      }
      List<Integer> codigos = new ArrayList<>();
      for (Future<Integer> f : pool.invokeAll(tarefas)) {
        codigos.add(f.get());
      }

      assertThat(codigos).containsExactlyInAnyOrder(201, 409);
      assertThat(totalPecas()).isEqualTo(1);
      assertThat(totalMovimentos()).isEqualTo(1);
      assertThat(jdbcTemplate.queryForObject("SELECT quantidade_estoque FROM pecas", Integer.class))
          .isEqualTo(10);
    } finally {
      pool.shutdownNow();
    }
  }

  @Test
  void shouldCreateExactlyOneWhenTenRequestsWithEquivalentCodesRunConcurrently() throws Exception {
    ExecutorService pool = Executors.newFixedThreadPool(10);
    try {
      List<Callable<Integer>> tarefas = new ArrayList<>();
      String[] variantes = {"Z-9", "z-9", " Z-9 ", "Z-9"};
      for (int i = 0; i < 10; i++) {
        String corpo = json("Filtro", variantes[i % variantes.length], "1.00", "1.00", "5", "0");
        tarefas.add(() -> enviar(corpo).andReturn().getResponse().getStatus());
      }
      List<Integer> codigos = new ArrayList<>();
      for (Future<Integer> f : pool.invokeAll(tarefas)) {
        codigos.add(f.get());
      }

      assertThat(codigos.stream().filter(c -> c == 201).count()).isEqualTo(1);
      assertThat(codigos.stream().filter(c -> c == 409).count()).isEqualTo(9);
      assertThat(totalPecas()).isEqualTo(1);
      assertThat(totalMovimentos()).isEqualTo(1);
    } finally {
      pool.shutdownNow();
    }
  }

  // US-CAT-20a, 20b, 20c e US-CAT-21

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "nome|{\"codigo\":\"C\",\"custo\":1,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "nome|{\"nome\":\"   \",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "codigo|{\"nome\":\"N\",\"custo\":1,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "codigo|{\"nome\":\"N\",\"codigo\":\"   \",\"custo\":1,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "custo|{\"nome\":\"N\",\"codigo\":\"C\",\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "custo|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":0,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "custo|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":-1,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "custo|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1.001,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "precoVenda|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "precoVenda|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":0,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "precoVenda|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":2.505,\"quantidadeInicial\":0,\"estoqueMinimo\":0}",
        "quantidadeInicial|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":1,\"quantidadeInicial\":-1,\"estoqueMinimo\":0}",
        "quantidadeInicial|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":1,\"estoqueMinimo\":0}",
        "estoqueMinimo|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":1,\"quantidadeInicial\":0,\"estoqueMinimo\":-1}",
        "estoqueMinimo|{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":1,\"quantidadeInicial\":0}"
      })
  void shouldReturn400NamingTheFieldAndStoreNothingWhenFieldIsInvalid(String campo, String corpo)
      throws Exception {
    enviar(corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value(campo))
        .andExpect(
            jsonPath("$.erros[0].chave")
                .value(org.hamcrest.Matchers.startsWith("peca.form." + campo + ".")))
        .andExpect(jsonPath("$.mensagem").exists())
        .andExpect(jsonPath("$.path").value(URL));

    assertThat(totalPecas()).isZero();
    assertThat(totalMovimentos()).isZero();
  }

  /** QA-1 e QA-4 (ADR-054): tipo errado ou fracionado sai em erros[] com campo e chave. */
  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "custo|\"abc\"|peca.form.custo.invalido",
        "custo|\"18.50\"|peca.form.custo.invalido",
        "precoVenda|true|peca.form.precoVenda.invalido",
        "quantidadeInicial|1.5|peca.form.quantidadeInicial.invalida",
        "quantidadeInicial|\"5\"|peca.form.quantidadeInicial.invalida",
        "quantidadeInicial|2147483648|peca.form.quantidadeInicial.invalida",
        "estoqueMinimo|1.5|peca.form.estoqueMinimo.invalido",
        "estoqueMinimo|true|peca.form.estoqueMinimo.invalido",
        "nome|123|peca.form.nome.obrigatorio",
        "codigo|{\"a\":[1]}|peca.form.codigo.obrigatorio"
      })
  void shouldReturn400WithFieldAndKeyWhenTypeIsWrongOrFractional(
      String campo, String valor, String chave) throws Exception {
    String corpo =
        "{\"nome\":\"N\",\"codigo\":\"C\",\"custo\":1,\"precoVenda\":1,"
            + "\"quantidadeInicial\":0,\"estoqueMinimo\":0}";
    corpo = corpo.replaceAll("\"" + campo + "\":(\"[^\"]*\"|[^,}]*)", "\"" + campo + "\":" + valor);

    MvcResult resultado =
        enviar(corpo)
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
            .andExpect(jsonPath("$.erros.length()").value(1))
            .andExpect(jsonPath("$.erros[0].campo").value(campo))
            .andExpect(jsonPath("$.erros[0].chave").value(chave))
            .andReturn();

    assertThat(resultado.getResponse().getContentAsString()).doesNotContain("abc", "18.50");
    assertThat(totalPecas()).isZero();
    assertThat(totalMovimentos()).isZero();
  }

  @Test
  void shouldReturnBothErrorsWhenNameIsEmptyAndCostHasWrongType() throws Exception {
    enviar(
            "{\"nome\":\"\",\"codigo\":\"C\",\"custo\":\"abc\",\"precoVenda\":1,"
                + "\"quantidadeInicial\":0,\"estoqueMinimo\":0}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros.length()").value(2))
        .andExpect(
            jsonPath("$.erros[*].campo").value(org.hamcrest.Matchers.hasItems("nome", "custo")));

    assertThat(totalPecas()).isZero();
  }

  @Test
  void shouldAcceptIntegerJsonNumberAsCost() throws Exception {
    enviar(
            "{\"nome\":\"N\",\"codigo\":\"C-INT\",\"custo\":18,\"precoVenda\":25,"
                + "\"quantidadeInicial\":0,\"estoqueMinimo\":0}")
        .andExpect(status().isCreated());
  }

  @Test
  void shouldKeepCorpoInvalidoWithEmptyErrorsWhenBodyIsNotAnObject() throws Exception {
    enviar("[]")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("CORPO_INVALIDO"))
        .andExpect(jsonPath("$.erros.length()").value(0));
    assertThat(totalPecas()).isZero();
  }

  /** D-049-1 (sem decisao do PO): a colisao por acento fica documentada, nao alterada. */
  @Test
  void shouldReturn409WhenAccentedCodeCollidesWithStoredCodePerD0491() throws Exception {
    enviar(json("N", "ABC01", "1", "1", "5", "0")).andExpect(status().isCreated());

    enviar(json("N2", "ÁBC01", "1", "1", "5", "0"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("PECA_CODIGO_DUPLICADO"))
        .andExpect(jsonPath("$.erros[0].campo").value("codigo"));

    assertThat(totalPecas()).isEqualTo(1);
    assertThat(totalMovimentos()).isEqualTo(1);
  }

  @Test
  void shouldKeepMovementUnchangedInDatabaseWhenSavedAgainWithOtherReason() throws Exception {
    long id = idDe(enviar(json("N", "IMUT-1", "1", "1", "4", "0")).andReturn());
    long movimentoId =
        jdbcTemplate.queryForObject(
            "SELECT id FROM movimentacoes_estoque WHERE peca_id = ?", Long.class, id);

    new TransactionTemplate(transactionManager)
        .executeWithoutResult(
            status -> {
              MovimentacaoEstoque original =
                  entityManager.find(MovimentacaoEstoque.class, movimentoId);
              movimentacaoRepository.save(
                  MovimentacaoEstoque.builder()
                      .id(original.getId())
                      .peca(original.getPeca())
                      .usuario(original.getUsuario())
                      .tipo(original.getTipo())
                      .quantidade(original.getQuantidade())
                      .quantidadeAnterior(original.getQuantidadeAnterior())
                      .quantidadePosterior(original.getQuantidadePosterior())
                      .dataMovimento(original.getDataMovimento())
                      .motivo("Alterado")
                      .build());
              entityManager.flush();
            });

    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT motivo FROM movimentacoes_estoque WHERE peca_id = ?", String.class, id))
        .isEqualTo("Estoque inicial");
  }

  @Test
  void shouldHaveNoInconsistencyInAuditQueryAfterCreation() throws Exception {
    long id = idDe(enviar(json("N", "AUD-1", "1", "1", "10", "0")).andReturn());

    assertThat(
            jdbcTemplate.queryForList(
                "SELECT quantidade_anterior, quantidade_posterior FROM movimentacoes_estoque "
                    + "WHERE peca_id = ?",
                id))
        .singleElement()
        .satisfies(
            linha -> {
              assertThat(linha.get("quantidade_anterior")).isEqualTo(0);
              assertThat(linha.get("quantidade_posterior")).isEqualTo(10);
            });
    assertThat(
            jdbcTemplate.queryForList(
                "SELECT p.id FROM pecas p JOIN movimentacoes_estoque m ON m.id = "
                    + "(SELECT MAX(m2.id) FROM movimentacoes_estoque m2 WHERE m2.peca_id = p.id) "
                    + "WHERE m.quantidade_posterior <> p.quantidade_estoque"))
        .isEmpty();
  }

  @Test
  void shouldRejectInDatabaseLowercaseTypeIncoherentBalanceAndNegativeBalance() {
    jdbcTemplate.update(
        "INSERT INTO pecas (id, nome, codigo, custo, preco_venda, quantidade_estoque, "
            + "estoque_minimo, ativo) VALUES (600, 'N', 'DB-2', 1, 1, 0, 0, TRUE)");
    String sql =
        "INSERT INTO movimentacoes_estoque (peca_id, usuario_id, tipo, quantidade, "
            + "quantidade_anterior, quantidade_posterior, data_movimento, motivo) "
            + "VALUES (600, 3, ?, ?, ?, ?, NOW(), 'x')";

    org.junit.jupiter.api.Assertions.assertThrows(
        org.springframework.dao.DataAccessException.class,
        () -> jdbcTemplate.update(sql, "entrada", 10, 0, 10));
    org.junit.jupiter.api.Assertions.assertThrows(
        org.springframework.dao.DataAccessException.class,
        () -> jdbcTemplate.update(sql, "ENTRADA", 10, 0, 9));
    org.junit.jupiter.api.Assertions.assertThrows(
        org.springframework.dao.DataAccessException.class,
        () -> jdbcTemplate.update(sql, "SAIDA", -11, 10, -1));
    assertThat(
            jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS WHERE "
                    + "TABLE_SCHEMA = DATABASE() AND CONSTRAINT_NAME = 'ck_mov_tipo'",
                Integer.class))
        .isZero();
  }

  @Test
  void shouldReturn400WithStableCodeAndNoInternalDetailWhenBodyIsUnreadable() throws Exception {
    MvcResult resultado =
        enviar("{\"nome\":\"N\",\"codigo\":")
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.codigo").value("CORPO_INVALIDO"))
            .andReturn();

    assertThat(resultado.getResponse().getContentAsString())
        .doesNotContain("Exception", "jackson", "\tat ");
    assertThat(totalPecas()).isZero();
  }

  // US-CAT-20d

  @Test
  void shouldAcceptLimitsAndReturn400WhenNameOver120OrCodeOver50() throws Exception {
    enviar(json("n".repeat(121), "C", "1", "1", "0", "0"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));
    enviar(json("N", "c".repeat(51), "1", "1", "0", "0"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("codigo"));
    assertThat(totalPecas()).isZero();
    assertThat(totalMovimentos()).isZero();

    enviar(
            json(
                " " + "n".repeat(120) + " ",
                "c".repeat(50),
                "99999999.99",
                "99999999.99",
                "0",
                "0"))
        .andExpect(status().isCreated());
    assertThat(totalPecas()).isEqualTo(1);
  }

  // US-CAT-20e

  @Test
  void shouldReturn401AndCreateNothingWhenTokenIsMissingOrInvalid() throws Exception {
    String corpo = json("Filtro", "FO-1", "1.00", "1.00", "5", "0");

    for (String autorizacao : new String[] {null, "Bearer abc.def.ghi"}) {
      var requisicao = post(URL).contentType(MediaType.APPLICATION_JSON).content(corpo);
      if (autorizacao != null) {
        requisicao.header(HttpHeaders.AUTHORIZATION, autorizacao);
      }
      mockMvc
          .perform(requisicao)
          .andExpect(status().isUnauthorized())
          .andExpect(jsonPath("$.codigo").value("NAO_AUTENTICADO"));
    }

    assertThat(totalPecas()).isZero();
    assertThat(totalMovimentos()).isZero();
  }

  // Contrato e schema

  @Test
  void shouldDocumentPostPecasWith201And400And401And409InOpenApi() throws Exception {
    String docs =
        mockMvc
            .perform(get("/v3/api-docs"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.paths['/api/v1/pecas'].post").exists())
            .andExpect(jsonPath("$.paths['/api/v1/pecas'].post.responses['201']").exists())
            .andExpect(jsonPath("$.paths['/api/v1/pecas'].post.responses['400']").exists())
            .andExpect(jsonPath("$.paths['/api/v1/pecas'].post.responses['401']").exists())
            .andExpect(jsonPath("$.paths['/api/v1/pecas'].post.responses['409']").exists())
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(docs).contains("PECA_CODIGO_DUPLICADO", "VALIDACAO_CAMPO", "CORPO_INVALIDO");
  }

  @Test
  void shouldApplyMigrationsV13AndV14ChecksAndKeepUniqueIndexOnPecas() {
    List<String> restricoes =
        jdbcTemplate.queryForList(
            "SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS WHERE "
                + "TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('pecas', 'movimentacoes_estoque')",
            String.class);

    assertThat(restricoes)
        .contains(
            "uq_pecas_codigo",
            "ck_pecas_codigo_sem_espaco_nas_pontas",
            "ck_pecas_nome_sem_espaco_nas_pontas",
            "fk_mov_usuario",
            "ck_mov_quantidade_conforme_tipo_estrito",
            "ck_mov_tipo_exato",
            "ck_mov_saldo_encadeado",
            "ck_mov_saldos_nao_negativos",
            "ck_mov_motivo_preenchido");
  }

  @Test
  void shouldRejectInDatabaseCodeWithSurroundingSpaceAndEntryWithNonPositiveQuantity() {
    org.junit.jupiter.api.Assertions.assertThrows(
        org.springframework.dao.DataAccessException.class,
        () ->
            jdbcTemplate.update(
                "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, "
                    + "estoque_minimo, ativo) VALUES ('N', 'abc ', 1, 1, 0, 0, TRUE)"));

    jdbcTemplate.update(
        "INSERT INTO pecas (id, nome, codigo, custo, preco_venda, quantidade_estoque, "
            + "estoque_minimo, ativo) VALUES (500, 'N', 'DB-1', 1, 1, 0, 0, TRUE)");
    org.junit.jupiter.api.Assertions.assertThrows(
        org.springframework.dao.DataAccessException.class,
        () ->
            jdbcTemplate.update(
                "INSERT INTO movimentacoes_estoque (peca_id, usuario_id, tipo, quantidade, "
                    + "data_movimento, motivo) VALUES (500, 3, 'ENTRADA', 0, NOW(), 'x')"));
  }

  private ResultActions enviar(String corpo) throws Exception {
    return mockMvc.perform(
        post(URL)
            .with(jwt().jwt(j -> j.subject(String.valueOf(USUARIO_ID))))
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo));
  }

  private long totalPecas() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM pecas", Long.class);
  }

  private long totalMovimentos() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM movimentacoes_estoque", Long.class);
  }

  private int estoqueNoBanco(long id) {
    return jdbcTemplate.queryForObject(
        "SELECT quantidade_estoque FROM pecas WHERE id = ?", Integer.class, id);
  }

  private int somaMovimentos(long id) {
    return jdbcTemplate.queryForObject(
        "SELECT COALESCE(SUM(quantidade), 0) FROM movimentacoes_estoque WHERE peca_id = ?",
        Integer.class,
        id);
  }

  private static long idDe(MvcResult resultado) throws Exception {
    String corpo = resultado.getResponse().getContentAsString();
    java.util.regex.Matcher m = java.util.regex.Pattern.compile("\"id\":(\\d+)").matcher(corpo);
    assertThat(m.find()).isTrue();
    return Long.parseLong(m.group(1));
  }

  private static String json(
      String nome,
      String codigo,
      String custo,
      String preco,
      String quantidadeInicial,
      String estoqueMinimo) {
    return "{\"nome\":\""
        + nome
        + "\",\"codigo\":\""
        + codigo
        + "\",\"custo\":"
        + custo
        + ",\"precoVenda\":"
        + preco
        + ",\"quantidadeInicial\":"
        + quantidadeInicial
        + ",\"estoqueMinimo\":"
        + estoqueMinimo
        + "}";
  }
}
