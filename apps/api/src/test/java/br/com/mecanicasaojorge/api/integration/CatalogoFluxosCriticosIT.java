package br.com.mecanicasaojorge.api.integration;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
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
 * US-SRV-05: as tres familias de rota do catalogo (servicos, pecas, movimentacoes) respondem 401
 * sem token e 2xx com token. 403 nao se aplica: nao existe permissao por perfil. A rota de
 * movimentacoes e da F16 e nao existe nesta branch; aqui so o 401 dela e provado. O 2xx ou 404
 * PECA_NAO_ENCONTRADA com token fica para a F16.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class CatalogoFluxosCriticosIT {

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
  void shouldReturnUnauthorizedWhenServicosHasNoToken() throws Exception {
    mockMvc.perform(get("/api/v1/servicos")).andExpect(status().isUnauthorized());
  }

  @Test
  void shouldReturnUnauthorizedWhenPecasHasNoToken() throws Exception {
    mockMvc.perform(get("/api/v1/pecas")).andExpect(status().isUnauthorized());
  }

  @Test
  void shouldReturnUnauthorizedWhenMovimentacoesHasNoToken() throws Exception {
    mockMvc
        .perform(get("/api/v1/pecas/1/movimentacoes"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.itens").doesNotExist());
  }

  @Test
  void shouldReturnOkWhenServicosHasToken() throws Exception {
    mockMvc
        .perform(get("/api/v1/servicos").with(jwt()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens").isArray());
  }

  @Test
  void shouldReturnOkWhenPecasHasToken() throws Exception {
    mockMvc
        .perform(get("/api/v1/pecas").with(jwt()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.itens").isArray());
  }
}
