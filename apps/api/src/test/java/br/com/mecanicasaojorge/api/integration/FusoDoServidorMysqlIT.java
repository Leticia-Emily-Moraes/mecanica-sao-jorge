package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * ADR-039, Confirmacao: com o servidor MySQL em -03:00, o instante lido e o gravado continuam
 * certos. Sem a regra 4 ({@code connectionTimeZone} e {@code forceConnectionTimeZoneToSession}) os
 * dois erram por 3 horas. Dados ficticios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class FusoDoServidorMysqlIT {

  private static final Duration TOLERANCIA = Duration.ofMinutes(1);

  @Container
  static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withCommand("--default-time-zone=-03:00")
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

  @Test
  void shouldReadDatabaseDefaultAsCurrentInstantWhenMysqlServerIsNotInUtc() throws Exception {
    assertThat(jdbcTemplate.queryForObject("SELECT @@global.time_zone", String.class))
        .isEqualTo("-03:00");
    jdbcTemplate.update("INSERT INTO clientes (nome) VALUES ('Maria Souza')");
    long cliente = ultimoId("clientes");
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca) "
            + "VALUES (?, 'ABC1234', 'Gol', 'Marca')",
        cliente);
    jdbcTemplate.update(
        "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, 'ABERTA')",
        cliente,
        ultimoId("veiculos"));

    String json =
        mockMvc
            .perform(get("/api/v1/ordens-servico").with(jwt()))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    Instant lida = Instant.parse(JsonPath.read(json, "$.itens[0].dataAbertura"));
    assertThat(Duration.between(lida, Instant.now()).abs()).isLessThan(TOLERANCIA);
  }

  @Test
  void shouldStoreCurrentInstantWhenApiWritesAndMysqlServerIsNotInUtc() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES "
            + "(3, 'Ana Ficticia', 'ana@oficina.test', 'x', 'FUNCIONARIO')");
    jdbcTemplate.update(
        "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, "
            + "estoque_minimo, ativo) VALUES ('Filtro', 'FO-1', 10.00, 20.00, 10, 5, TRUE)");
    long peca = ultimoId("pecas");

    mockMvc
        .perform(
            post("/api/v1/pecas/{id}/movimentacoes", peca)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"tipo\":\"ENTRADA\",\"quantidade\":1,\"motivo\":\"Compra\"}")
                .with(jwt().jwt(j -> j.subject("3"))))
        .andExpect(status().isCreated());

    Long diferencaSegundos =
        jdbcTemplate.queryForObject(
            "SELECT ABS(UNIX_TIMESTAMP() - UNIX_TIMESTAMP(data_movimento)) "
                + "FROM movimentacoes_estoque WHERE peca_id = ?",
            Long.class,
            peca);
    assertThat(diferencaSegundos).isLessThan(TOLERANCIA.toSeconds());
  }

  private long ultimoId(String tabela) {
    return jdbcTemplate.queryForObject("SELECT MAX(id) FROM " + tabela, Long.class);
  }
}
