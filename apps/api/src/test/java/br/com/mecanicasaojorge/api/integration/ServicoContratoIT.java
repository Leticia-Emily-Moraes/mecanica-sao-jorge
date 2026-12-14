package br.com.mecanicasaojorge.api.integration;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Contrato de GET /api/v1/servicos em /v3/api-docs (F05a, US-SRV-01 a US-SRV-06): parametros,
 * limites, respostas e esquema do item.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class ServicoContratoIT {

  private static final String GET = "$.paths['/api/v1/servicos'].get";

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

  @Test
  void shouldDocumentQueryParametersWithDefaultsAndLimitsWhenReadingOpenApi() throws Exception {
    String parametros = GET + ".parameters";

    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath(parametros + ".length()").value(4))
        .andExpect(jsonPath(parametros + "[?(@.name=='q')].schema.maxLength").value(100))
        .andExpect(jsonPath(parametros + "[?(@.name=='ativo')].schema.enum[0]").value("true"))
        .andExpect(jsonPath(parametros + "[?(@.name=='ativo')].schema.enum[1]").value("false"))
        .andExpect(jsonPath(parametros + "[?(@.name=='page')].schema.default").value(0))
        .andExpect(jsonPath(parametros + "[?(@.name=='page')].schema.minimum").value(0))
        .andExpect(jsonPath(parametros + "[?(@.name=='size')].schema.default").value(20))
        .andExpect(jsonPath(parametros + "[?(@.name=='size')].schema.minimum").value(1))
        .andExpect(jsonPath(parametros + "[?(@.name=='size')].schema.maximum").value(100));
  }

  @Test
  void shouldDocument200And400And401And500WithErrorResponseAndBearerWhenReadingOpenApi()
      throws Exception {
    String respostas = GET + ".responses";

    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath(respostas + ".length()").value(4))
        .andExpect(
            jsonPath(respostas + "['200'].content['*/*'].schema['$ref']")
                .value("#/components/schemas/PaginaResponseServicoListResponse"))
        .andExpect(
            jsonPath(respostas + "['400'].content['*/*'].schema['$ref']")
                .value("#/components/schemas/ErrorResponse"))
        .andExpect(
            jsonPath(respostas + "['401'].content['*/*'].schema['$ref']")
                .value("#/components/schemas/ErrorResponse"))
        .andExpect(
            jsonPath(respostas + "['500'].content['*/*'].schema['$ref']")
                .value("#/components/schemas/ErrorResponse"))
        .andExpect(jsonPath(GET + ".security[0].bearerAuth").isArray());
  }

  @Test
  void shouldDocumentItemFieldsWithoutPersonalDataWhenReadingOpenApi() throws Exception {
    String item = "$.components.schemas.ServicoListResponse.properties";

    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath(item + ".length()").value(5))
        .andExpect(jsonPath(item + ".id.type").value("integer"))
        .andExpect(jsonPath(item + ".nome.type").value("string"))
        .andExpect(jsonPath(item + ".valorPadraoMaoObra.type").value("number"))
        .andExpect(jsonPath(item + ".tempoEstimadoHoras.type").value("number"))
        .andExpect(jsonPath(item + ".ativo.type").value("boolean"));
  }
}
