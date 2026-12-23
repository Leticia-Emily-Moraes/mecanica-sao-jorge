package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * QA da F11: entrada hostil em POST /api/v1/servicos. Nenhuma entrada pode virar 5xx, vazar detalhe
 * interno nem gravar linha. MySQL 8.4 real via Testcontainers.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoCriarEntradaHostilIT {

  private static final String URL = "/api/v1/servicos";

  @Container
  static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withDatabaseName("mecanica_sao_jorge_qa")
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

  @ParameterizedTest
  @ValueSource(strings = {"1e400", "-1e400", "1E+400", "1e-400"})
  void shouldReturn400AndStoreNothingWhenNumberHasHugeExponent(String numero) throws Exception {
    MvcResult resultado =
        enviar(
                "{\"nome\":\"Freio\",\"valorPadraoMaoObra\":"
                    + numero
                    + ",\"tempoEstimadoHoras\":1.5}")
            .andReturn();

    assertThat(resultado.getResponse().getStatus()).isEqualTo(400);
    assertThat(resultado.getResponse().getContentAsString())
        .doesNotContain("Exception", "\tat ", "java.");
    assertThat(total()).isZero();
  }

  @Test
  void shouldNotReturn5xxWhenNameHasNulCharacter() throws Exception {
    MvcResult resultado =
        enviar("{\"nome\":\"Fre\\u0000io\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5}")
            .andReturn();

    assertThat(resultado.getResponse().getStatus()).isLessThan(500);
  }

  @Test
  void shouldReturn400WhenNameIsHundredThousandCharacters() throws Exception {
    enviar(
            "{\"nome\":\""
                + "a".repeat(100_000)
                + "\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));

    assertThat(total()).isZero();
  }

  @Test
  void shouldNotReturn5xxWhenNameIsHundredEmojis() throws Exception {
    // 100 pontos de codigo, 200 unidades UTF-16: documenta como o limite "100 caracteres" conta.
    MvcResult resultado =
        enviar(
                "{\"nome\":\""
                    + "🔧".repeat(100)
                    + "\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5}")
            .andReturn();

    assertThat(resultado.getResponse().getStatus()).isLessThan(500);
  }

  @Test
  void shouldReturn415WhenContentTypeIsNotJson() throws Exception {
    mockMvc
        .perform(
            post(URL)
                .with(jwt().jwt(j -> j.subject("3")))
                .contentType(MediaType.TEXT_PLAIN)
                .content("{\"nome\":\"Freio\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1}"))
        .andExpect(status().isUnsupportedMediaType());

    assertThat(total()).isZero();
  }

  @Test
  void shouldReturn400WhenNameHasOnlyNonBreakingSpaces() throws Exception {
    enviar("{\"nome\":\"\\u00A0\\u00A0\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));

    assertThat(total()).isZero();
  }

  @Test
  void shouldStoreSqlInjectionPayloadAsPlainTextWhenNameHasIt() throws Exception {
    enviar(
            "{\"nome\":\"x'; DROP TABLE servicos; --\",\"valorPadraoMaoObra\":60,"
                + "\"tempoEstimadoHoras\":1.5}")
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.nome").value("x'; DROP TABLE servicos; --"));

    assertThat(total()).isEqualTo(1);
  }

  private org.springframework.test.web.servlet.ResultActions enviar(String conteudo)
      throws Exception {
    return mockMvc.perform(
        post(URL)
            .with(jwt().jwt(j -> j.subject("3")))
            .contentType(MediaType.APPLICATION_JSON)
            .content(conteudo));
  }

  private long total() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM servicos", Long.class);
  }
}
