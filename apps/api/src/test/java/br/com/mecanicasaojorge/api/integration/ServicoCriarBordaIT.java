package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Casos de borda de QA para POST /api/v1/servicos (F11), alem do {@link ServicoCriarIT}: Unicode no
 * nome, corpo nulo e vazamento do nome em log. MySQL 8.4 real via Testcontainers.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
@ExtendWith(OutputCaptureExtension.class)
class ServicoCriarBordaIT {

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

  @Test
  void shouldReturn409WhenNameDiffersOnlyByDecomposedAccent() throws Exception {
    enviar(corpo("Troca de óleo")).andExpect(status().isCreated());

    enviar(corpo("Troca de óleo"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.codigo").value("SERVICO_NOME_DUPLICADO"))
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));

    assertThat(total()).isEqualTo(1);
  }

  @ParameterizedTest
  @ValueSource(strings = {"\\u00A0Freio\\u00A0", "\\tFreio\\t", "\\u2007Freio\\u202F"})
  void shouldTrimUnicodeSpacesAtTheEndsWhenNameIsSaved(String nomeEscapado) throws Exception {
    enviar(
            "{\"nome\":\""
                + nomeEscapado
                + "\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5}")
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.nome").value("Freio"));

    assertThat(jdbcTemplate.queryForObject("SELECT nome FROM servicos", String.class))
        .isEqualTo("Freio");
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "null"})
  void shouldReturn400WithStableCodeWhenBodyIsEmptyOrNull(String conteudo) throws Exception {
    enviar(conteudo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("CORPO_INVALIDO"));

    assertThat(total()).isZero();
  }

  @Test
  void shouldReturn400WhenNameIsExplicitNull() throws Exception {
    enviar("{\"nome\":null,\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("nome"));

    assertThat(total()).isZero();
  }

  @Test
  void shouldNotWriteServiceNameToLogWhenCreatingOrConflicting(CapturedOutput saida)
      throws Exception {
    enviar(corpo("NomeSecretoXyz")).andExpect(status().isCreated());
    enviar(corpo("nomesecretoxyz")).andExpect(status().isConflict());

    assertThat(saida.getAll().toLowerCase()).doesNotContain("nomesecretoxyz");
    assertThat(saida.getAll())
        .contains("servicos.criar servicoId=")
        .doesNotContain("Duplicate entry");
  }

  private ResultActions enviar(String conteudo) throws Exception {
    return mockMvc.perform(
        post("/api/v1/servicos")
            .with(jwt().jwt(j -> j.subject("3")))
            .contentType(MediaType.APPLICATION_JSON)
            .content(conteudo));
  }

  private long total() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM servicos", Long.class);
  }

  private static String corpo(String nome) {
    return "{\"nome\":\"" + nome + "\",\"valorPadraoMaoObra\":60,\"tempoEstimadoHoras\":1.5}";
  }
}
