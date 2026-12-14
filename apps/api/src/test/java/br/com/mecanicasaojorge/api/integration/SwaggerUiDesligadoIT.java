package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
 * Swagger UI desligado por padrao (CVE-2026-144292 no DOMPurify embutido, sem versao corrigida no
 * webjar): sem SWAGGER_UI_ENABLED, a interface nao e servida e o contrato em /v3/api-docs segue no
 * ar.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class SwaggerUiDesligadoIT {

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
  void shouldNotServeSwaggerUiWhenVariableIsAbsent() throws Exception {
    int redirect = mockMvc.perform(get("/swagger-ui.html")).andReturn().getResponse().getStatus();
    var pagina = mockMvc.perform(get("/swagger-ui/index.html")).andReturn().getResponse();

    assertThat(redirect).isEqualTo(404);
    assertThat(pagina.getStatus()).isEqualTo(404);
    assertThat(pagina.getContentAsString()).doesNotContain("swagger-ui-bundle.js");
  }

  @Test
  void shouldKeepOpenApiContractWhenSwaggerUiIsOff() throws Exception {
    mockMvc.perform(get("/v3/api-docs")).andExpect(status().isOk());
  }
}
