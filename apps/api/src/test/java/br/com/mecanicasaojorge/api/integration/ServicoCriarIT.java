package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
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
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * POST /api/v1/servicos de ponta a ponta contra MySQL 8.4 real, com todas as migrations aplicadas
 * pelo Flyway e {@code ddl-auto: validate} (F11, US-CAT-06 a US-CAT-09; ADR-048).
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoCriarIT {

  private static final String URL = "/api/v1/servicos";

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

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM servicos");
  }

  // US-CAT-06

  @Test
  void shouldReturn201WithLocationActiveAndTrimmedNameAndBeFoundByListing() throws Exception {
    MvcResult resultado =
        enviar(json("  Troca de óleo  ", "60.00", "1.5"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.nome").value("Troca de óleo"))
            .andExpect(jsonPath("$.ativo").value(true))
            .andExpect(jsonPath("$.valorPadraoMaoObra").value(60.0))
            .andExpect(jsonPath("$.tempoEstimadoHoras").value(1.5))
            .andReturn();

    long id = idDe(resultado);
    assertThat(resultado.getResponse().getHeader(HttpHeaders.LOCATION)).isEqualTo(URL + "/" + id);
    assertThat(
            jdbcTemplate.queryForObject("SELECT nome FROM servicos WHERE id = ?", String.class, id))
        .isEqualTo("Troca de óleo");

    mockMvc
        .perform(get(URL).param("q", "Troca de óleo").with(jwt().jwt(j -> j.subject("3"))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens[*].id").value(hasItem((int) id)));
  }

  // US-CAT-06A

  @Test
  void shouldReturn401AndCreateNothingWhenTokenIsMissingOrInvalid() throws Exception {
    String corpo = json("Freio", "60.00", "1.5");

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

    assertThat(total()).isZero();
  }

  // US-CAT-06B

  @Test
  void shouldIgnoreActiveFalseInBodyAndCreateActiveService() throws Exception {
    enviar(
            "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1.5,"
                + "\"ativo\":false,\"id\":999}")
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.ativo").value(true))
        .andExpect(jsonPath("$.id").value(org.hamcrest.Matchers.not(999)));

    assertThat(jdbcTemplate.queryForObject("SELECT ativo FROM servicos", Boolean.class)).isTrue();
  }

  // US-CAT-07 e US-CAT-09

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "nome|{\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1.5}",
        "nome|{\"nome\":\"\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1.5}",
        "nome|{\"nome\":\"   \",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1.5}",
        "valorPadraoMaoObra|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":0,\"tempoEstimadoHoras\":1.5}",
        "valorPadraoMaoObra|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":-1,\"tempoEstimadoHoras\":1.5}",
        "valorPadraoMaoObra|{\"nome\":\"Freio\",\"tempoEstimadoHoras\":1.5}",
        "valorPadraoMaoObra|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":10.001,\"tempoEstimadoHoras\":1.5}",
        "valorPadraoMaoObra|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":100000000.00,\"tempoEstimadoHoras\":1.5}",
        "tempoEstimadoHoras|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":0}",
        "tempoEstimadoHoras|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":-2}",
        "tempoEstimadoHoras|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00}",
        "tempoEstimadoHoras|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1.505}",
        "tempoEstimadoHoras|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1000.00}"
      })
  void shouldReturn400WithFieldAndStableCodeAndStoreNothingWhenFieldIsInvalid(
      String campo, String corpo) throws Exception {
    enviar(corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value(campo))
        .andExpect(
            jsonPath("$.erros[0].chave").value("servico.form." + campo + "." + sufixo(campo)));

    assertThat(total()).isZero();
  }

  @Test
  void shouldReturn400WhenNameHas101CharactersAndAccept100AfterTrim() throws Exception {
    enviar(json("a".repeat(101), "60.00", "1.5"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("nome"))
        .andExpect(jsonPath("$.erros[0].chave").value("servico.form.nome.tamanho"));
    assertThat(total()).isZero();

    enviar(json(" " + "a".repeat(100) + " ", "99999999.99", "999.99"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.nome").value("a".repeat(100)));
    assertThat(total()).isEqualTo(1);
  }

  // US-CAT-07A

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":",
        "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":\"abc\",\"tempoEstimadoHoras\":1.5}",
        "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":[1]}",
        "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":\"150.00\",\"tempoEstimadoHoras\":1.5}",
        "{\"nome\":123,\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1.5}",
        "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":true}",
        "[]"
      })
  void shouldReturn400WithStableCodeAndNoInternalDetailWhenBodyIsUnreadable(String corpo)
      throws Exception {
    MvcResult resultado =
        enviar(corpo)
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.codigo").value("CORPO_INVALIDO"))
            .andExpect(jsonPath("$.erros.length()").value(0))
            .andReturn();

    assertThat(resultado.getResponse().getContentAsString())
        .doesNotContain("Exception", "jackson", "\tat ", "abc");
    assertThat(total()).isZero();
  }

  @Test
  void shouldAcceptJsonIntegerInDecimalField() throws Exception {
    enviar(json("Alinhamento", "150", "2")).andExpect(status().isCreated());
    assertThat(total()).isEqualTo(1);
  }

  // US-CAT-09 (achado A2)

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "tempoEstimadoHoras|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60.00,\"tempoEstimadoHoras\":1000.00}",
        "valorPadraoMaoObra|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":100000000.001,\"tempoEstimadoHoras\":1.5}",
        "valorPadraoMaoObra|{\"nome\":\"Freio\",\"valorPadraoMaoObra\":1.234,\"tempoEstimadoHoras\":1.5}"
      })
  void shouldReturnOneErrorOnlyForFieldThatBreaksTwoConstraints(String campo, String corpo)
      throws Exception {
    enviar(corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros.length()").value(1))
        .andExpect(jsonPath("$.erros[0].campo").value(campo));
    assertThat(total()).isZero();
  }

  @Test
  void shouldReturnThreeSortedErrorsWhenAllFieldsAreInvalid() throws Exception {
    enviar(json("", "0", "0"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros.length()").value(3))
        .andExpect(jsonPath("$.erros[0].campo").value("nome"))
        .andExpect(jsonPath("$.erros[1].campo").value("tempoEstimadoHoras"))
        .andExpect(jsonPath("$.erros[2].campo").value("valorPadraoMaoObra"));
  }

  // US-CAT-08

  @ParameterizedTest
  @CsvSource({
    "Troca de óleo, Troca de oleo",
    "Troca de óleo, TROCA DE ÓLEO",
    "Troca de oleo, Troca de óleo",
    "Calço, Calco"
  })
  void shouldReturn409WithFieldAndCodeWhenNameIsEquivalentToExistingOne(
      String existente, String novo) throws Exception {
    enviar(json(existente, "60.00", "1.5")).andExpect(status().isCreated());

    MvcResult conflito =
        enviar(json("  " + novo + " ", "70.00", "2"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.codigo").value("SERVICO_NOME_DUPLICADO"))
            .andExpect(jsonPath("$.erros[0].campo").value("nome"))
            .andExpect(jsonPath("$.erros[0].chave").value("servico.form.nome.duplicado"))
            .andReturn();

    assertThat(conflito.getResponse().getContentAsString()).doesNotContain(novo.trim());
    assertThat(conflito.getResponse().getHeader(HttpHeaders.LOCATION)).isNull();
    assertThat(total()).isEqualTo(1);
  }

  @Test
  void shouldReturn409WhenEquivalentNameBelongsToInactiveService() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO servicos (nome, valor_padrao_mao_obra, tempo_estimado_horas, ativo) "
            + "VALUES ('Freio', 50.00, 1.00, FALSE)");

    enviar(json("FREIO", "60.00", "1.5"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NOME_DUPLICADO"));

    assertThat(total()).isEqualTo(1);
  }

  @Test
  void shouldKeepInternalDoubleSpaceAsDifferentName() throws Exception {
    enviar(json("Troca de óleo", "60.00", "1.5")).andExpect(status().isCreated());
    enviar(json("Troca  de óleo", "60.00", "1.5")).andExpect(status().isCreated());

    assertThat(total()).isEqualTo(2);
  }

  // US-CAT-08A

  @Test
  void shouldCreateExactlyOneAndReturn409ForTheOtherWhenTwoRequestsRunConcurrently()
      throws Exception {
    ExecutorService pool = Executors.newFixedThreadPool(2);
    try {
      java.util.concurrent.CyclicBarrier largada = new java.util.concurrent.CyclicBarrier(2);
      List<Callable<Integer>> tarefas = new ArrayList<>();
      for (String nome : new String[] {"Balanceamento", "BALANCEAMENTO"}) {
        String corpo = json(nome, "60.00", "1.5");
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
      assertThat(total()).isEqualTo(1);
    } finally {
      pool.shutdownNow();
    }
  }

  @Test
  void shouldCreateExactlyOneWhenTenRequestsWithEquivalentNamesRunConcurrently() throws Exception {
    ExecutorService pool = Executors.newFixedThreadPool(10);
    try {
      List<Callable<Integer>> tarefas = new ArrayList<>();
      String[] variantes = {"Cambio", "Câmbio", "CAMBIO", "cambio"};
      for (int i = 0; i < 10; i++) {
        String corpo = json(variantes[i % variantes.length], "60.00", "1.5");
        tarefas.add(() -> enviar(corpo).andReturn().getResponse().getStatus());
      }
      List<Integer> codigos = new ArrayList<>();
      for (Future<Integer> f : pool.invokeAll(tarefas)) {
        codigos.add(f.get());
      }

      assertThat(codigos.stream().filter(c -> c == 201).count()).isEqualTo(1);
      assertThat(codigos.stream().filter(c -> c == 409).count()).isEqualTo(9);
      assertThat(total()).isEqualTo(1);
    } finally {
      pool.shutdownNow();
    }
  }

  // Contrato

  @Test
  void shouldDocumentPostServicosWith201And400And401And409InOpenApi() throws Exception {
    String docs =
        mockMvc
            .perform(get("/v3/api-docs"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.paths['/api/v1/servicos'].post").exists())
            .andExpect(jsonPath("$.paths['/api/v1/servicos'].post.responses['201']").exists())
            .andExpect(jsonPath("$.paths['/api/v1/servicos'].post.responses['400']").exists())
            .andExpect(jsonPath("$.paths['/api/v1/servicos'].post.responses['401']").exists())
            .andExpect(jsonPath("$.paths['/api/v1/servicos'].post.responses['409']").exists())
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(docs).contains("SERVICO_NOME_DUPLICADO", "VALIDACAO_CAMPO", "CORPO_INVALIDO");
  }

  @Test
  void shouldApplyMigrationV12AndKeepUniqueIndexAndTrimCheckOnServicos() {
    List<String> restricoes =
        jdbcTemplate.queryForList(
            "SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS WHERE "
                + "TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'servicos' "
                + "ORDER BY CONSTRAINT_NAME",
            String.class);

    assertThat(restricoes).contains("uk_servicos_nome", "ck_servicos_nome_sem_espaco_nas_pontas");
  }

  private ResultActions enviar(String corpo) throws Exception {
    return mockMvc.perform(
        post(URL)
            .with(jwt().jwt(j -> j.subject("3")))
            .contentType(MediaType.APPLICATION_JSON)
            .content(corpo));
  }

  private long total() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM servicos", Long.class);
  }

  private static String sufixo(String campo) {
    return "nome".equals(campo) ? "obrigatorio" : "invalido";
  }

  private static long idDe(MvcResult resultado) throws Exception {
    String corpo = resultado.getResponse().getContentAsString();
    java.util.regex.Matcher m = java.util.regex.Pattern.compile("\"id\":(\\d+)").matcher(corpo);
    assertThat(m.find()).isTrue();
    return Long.parseLong(m.group(1));
  }

  private static String json(String nome, String valor, String tempo) {
    return "{\"nome\":\""
        + nome
        + "\",\"valorPadraoMaoObra\":"
        + valor
        + ",\"tempoEstimadoHoras\":"
        + tempo
        + "}";
  }
}
