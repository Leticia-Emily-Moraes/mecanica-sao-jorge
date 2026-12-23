package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Trava o corpo exato das respostas do PUT /api/v1/servicos/{id} (F12). Os mesmos textos estao em
 * docs/api/servicos.md; se um mudar, este teste quebra e a documentacao precisa acompanhar. O
 * timestamp e removido porque muda a cada chamada.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoAtualizarContratoIT {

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
    jdbcTemplate.update(
        "INSERT INTO servicos (id, nome, valor_padrao_mao_obra, tempo_estimado_horas, ativo) "
            + "VALUES (1, 'Troca de óleo', 60.00, 1.50, TRUE), "
            + "(2, 'Alinhamento', 80.00, 1.00, TRUE)");
  }

  @Test
  void shouldMatchDocumentedBodyWhenUpdateSucceeds() throws Exception {
    MockHttpServletResponse r =
        enviar(
            2,
            """
            {"nome":"  Alinhamento e balanceamento ","valorPadraoMaoObra":120.00,\
            "tempoEstimadoHoras":1.5,"ativo":true}""");
    assertThat(r.getStatus()).isEqualTo(200);
    assertThat(corpo(r))
        .isEqualTo(
            """
            {"id":2,"nome":"Alinhamento e balanceamento","valorPadraoMaoObra":120.00,\
            "tempoEstimadoHoras":1.5,"ativo":true}""");
  }

  @Test
  void shouldMatchDocumentedBodyWhenServiceIsInactivated() throws Exception {
    MockHttpServletResponse r =
        enviar(
            2,
            """
            {"nome":"Alinhamento","valorPadraoMaoObra":80.00,\
            "tempoEstimadoHoras":1.0,"ativo":false}""");
    assertThat(r.getStatus()).isEqualTo(200);
    assertThat(corpo(r))
        .isEqualTo(
            """
            {"id":2,"nome":"Alinhamento","valorPadraoMaoObra":80.00,\
            "tempoEstimadoHoras":1.0,"ativo":false}""");
  }

  @Test
  void shouldMatchDocumentedBodyWhenServiceDoesNotExist() throws Exception {
    MockHttpServletResponse r =
        enviar(
            999,
            """
            {"nome":"X","valorPadraoMaoObra":10.00,"tempoEstimadoHoras":1.0,"ativo":true}""");
    assertThat(r.getStatus()).isEqualTo(404);
    assertThat(corpo(r))
        .isEqualTo(
            """
            {"status":404,"erro":"Not Found","codigo":"SERVICO_NAO_ENCONTRADO",\
            "mensagem":"Servico nao encontrado","path":"/api/v1/servicos/999","erros":[]}""");
  }

  @Test
  void shouldMatchDocumentedBodyWhenNameBelongsToAnotherService() throws Exception {
    MockHttpServletResponse r =
        enviar(
            2,
            """
            {"nome":"  troca de OLEO ","valorPadraoMaoObra":80.00,\
            "tempoEstimadoHoras":1.0,"ativo":true}""");
    assertThat(r.getStatus()).isEqualTo(409);
    assertThat(corpo(r))
        .isEqualTo(
            """
            {"status":409,"erro":"Conflict","codigo":"SERVICO_NOME_DUPLICADO",\
            "mensagem":"Servico ja cadastrado com este nome","path":"/api/v1/servicos/2",\
            "erros":[{"campo":"nome","chave":"servico.form.nome.duplicado"}]}""");
  }

  @Test
  void shouldMatchDocumentedBodyWhenSeveralFieldsAreInvalid() throws Exception {
    MockHttpServletResponse r =
        enviar(
            2,
            """
            {"nome":"   ","valorPadraoMaoObra":-1,"tempoEstimadoHoras":0,"ativo":true}""");
    assertThat(r.getStatus()).isEqualTo(400);
    // A ordem das chaves dentro de "mensagem" varia entre execucoes; erros[] sai ordenado por
    // campo. Por isso a mensagem e removida antes de comparar.
    assertThat(corpo(r).replaceFirst("\"mensagem\":\"[^\"]*\",", ""))
        .isEqualTo(
            """
            {"status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO",\
            "path":"/api/v1/servicos/2",\
            "erros":[{"campo":"nome","chave":"servico.form.nome.obrigatorio"},\
            {"campo":"tempoEstimadoHoras","chave":"servico.form.tempoEstimadoHoras.invalido"},\
            {"campo":"valorPadraoMaoObra","chave":"servico.form.valorPadraoMaoObra.invalido"}]}""");
  }

  @Test
  void shouldMatchDocumentedBodyWhenAtivoIsMissing() throws Exception {
    MockHttpServletResponse r =
        enviar(
            2,
            """
            {"nome":"X","valorPadraoMaoObra":10.00,"tempoEstimadoHoras":1.0}""");
    assertThat(r.getStatus()).isEqualTo(400);
    assertThat(corpo(r))
        .isEqualTo(
            """
            {"status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO",\
            "mensagem":"servico.form.ativo.obrigatorio","path":"/api/v1/servicos/2",\
            "erros":[{"campo":"ativo","chave":"servico.form.ativo.obrigatorio"}]}""");
  }

  @Test
  void shouldMatchDocumentedBodyWhenJsonIsMalformed() throws Exception {
    MockHttpServletResponse r = enviar(2, "{\"nome\":");
    assertThat(r.getStatus()).isEqualTo(400);
    assertThat(corpo(r))
        .isEqualTo(
            """
            {"status":400,"erro":"Bad Request","codigo":"CORPO_INVALIDO",\
            "mensagem":"Corpo da requisicao invalido","path":"/api/v1/servicos/2","erros":[]}""");
  }

  private MockHttpServletResponse enviar(long id, String corpo) throws Exception {
    return mockMvc
        .perform(
            put("/api/v1/servicos/" + id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo)
                .with(jwt().jwt(j -> j.subject("3"))))
        .andReturn()
        .getResponse();
  }

  /** Corpo da resposta sem o timestamp, que muda a cada chamada. */
  private static String corpo(MockHttpServletResponse r) throws Exception {
    return r.getContentAsString(StandardCharsets.UTF_8)
        .replaceFirst("\"timestamp\":\"[^\"]*\",", "");
  }
}
