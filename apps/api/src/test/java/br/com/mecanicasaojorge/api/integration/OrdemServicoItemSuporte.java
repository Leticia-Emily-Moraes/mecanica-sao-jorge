package br.com.mecanicasaojorge.api.integration;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.testcontainers.containers.MySQLContainer;

/**
 * Base dos testes de itens e desconto da OS (F19) contra MySQL 8.4 real. Um container para as
 * classes filhas, iniciado uma vez: o contexto do Spring e reaproveitado entre elas. Dados
 * ficticios.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
abstract class OrdemServicoItemSuporte {

  static final String URL = "/api/v1/ordens-servico/";
  static final String NOME_CLIENTE = "Maria Ficticia";
  static final String PLACA = "ABC1234";

  private static final MySQLContainer<?> MYSQL =
      new MySQLContainer<>("mysql:8.4")
          .withDatabaseName("mecanica_sao_jorge_it")
          .withUsername("mecanica_it")
          .withPassword("mecanica_it_password");

  static {
    MYSQL.start();
  }

  @DynamicPropertySource
  static void datasourceProperties(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", MYSQL::getJdbcUrl);
    registry.add("spring.datasource.username", MYSQL::getUsername);
    registry.add("spring.datasource.password", MYSQL::getPassword);
    registry.add("jwt.secret", () -> "it-test-secret-nao-usar-em-producao-0123456789");
  }

  @Autowired MockMvc mockMvc;
  @Autowired JdbcTemplate jdbcTemplate;

  long clienteId;
  long veiculoId;
  long os;

  @BeforeEach
  void prepararBase() {
    for (String tabela :
        new String[] {
          "movimentacoes_estoque",
          "ordens_servico_servicos",
          "ordens_servico_pecas",
          "ordens_servico",
          "veiculos",
          "clientes",
          "pecas",
          "servicos",
          "usuarios"
        }) {
      jdbcTemplate.update("DELETE FROM " + tabela);
    }
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) "
            + "VALUES (3, 'Ana Ficticia', 'ana@oficina.test', 'x', 'FUNCIONARIO')");
    jdbcTemplate.update(
        "INSERT INTO clientes (nome, telefone, email, cpf, endereco) VALUES (?, '11900000000', "
            + "'maria@oficina.test', '12345678909', 'Rua Ficticia 1')",
        NOME_CLIENTE);
    clienteId = ultimoId("clientes");
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca) VALUES (?, ?, 'Gol', 'Marca')",
        clienteId,
        PLACA);
    veiculoId = ultimoId("veiculos");
    os = novaOs("ABERTA");
  }

  static RequestPostProcessor usuario() {
    return jwt().jwt(token -> token.subject("3"));
  }

  ResultActions detalhar(long ordem) throws Exception {
    return mockMvc.perform(get(URL + ordem).with(usuario()));
  }

  ResultActions incluirServico(long ordem, long servico, int quantidade) throws Exception {
    return enviar(
        post(URL + ordem + "/itens-servico"),
        "{\"servicoId\":%d,\"quantidade\":%d}".formatted(servico, quantidade));
  }

  ResultActions incluirPeca(long ordem, long peca, int quantidade) throws Exception {
    return enviar(
        post(URL + ordem + "/itens-pecas"),
        "{\"pecaId\":%d,\"quantidade\":%d}".formatted(peca, quantidade));
  }

  ResultActions removerServico(long ordem, long item) throws Exception {
    return mockMvc.perform(delete(URL + ordem + "/itens-servico/" + item).with(usuario()));
  }

  ResultActions removerPeca(long ordem, long item) throws Exception {
    return mockMvc.perform(delete(URL + ordem + "/itens-pecas/" + item).with(usuario()));
  }

  ResultActions descontar(long ordem, String valor) throws Exception {
    return enviar(patch(URL + ordem + "/desconto"), "{\"desconto\":" + valor + "}");
  }

  ResultActions enviar(MockHttpServletRequestBuilder requisicao, String corpo) throws Exception {
    return mockMvc.perform(
        requisicao.with(usuario()).contentType(MediaType.APPLICATION_JSON).content(corpo));
  }

  long novaOs(String status) {
    jdbcTemplate.update(
        "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, ?)",
        clienteId,
        veiculoId,
        status);
    return ultimoId("ordens_servico");
  }

  long servico(String valor, boolean ativo) {
    jdbcTemplate.update(
        "INSERT INTO servicos (nome, valor_padrao_mao_obra, ativo) VALUES (?, ?, ?)",
        "Servico " + System.nanoTime(),
        new BigDecimal(valor),
        ativo);
    return ultimoId("servicos");
  }

  long peca(String precoVenda, int saldo, boolean ativo) {
    jdbcTemplate.update(
        "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, estoque_minimo, "
            + "ativo) VALUES ('Filtro', ?, 7.00, ?, ?, 0, ?)",
        "COD-" + System.nanoTime(),
        new BigDecimal(precoVenda),
        saldo,
        ativo);
    return ultimoId("pecas");
  }

  long ultimoId(String tabela) {
    return jdbcTemplate.queryForObject("SELECT MAX(id) FROM " + tabela, Long.class);
  }

  int contar(String tabela) {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + tabela, Integer.class);
  }

  int saldo(long peca) {
    return jdbcTemplate.queryForObject(
        "SELECT quantidade_estoque FROM pecas WHERE id = ?", Integer.class, peca);
  }

  BigDecimal coluna(long ordem, String nome) {
    return jdbcTemplate.queryForObject(
        "SELECT " + nome + " FROM ordens_servico WHERE id = ?", BigDecimal.class, ordem);
  }
}
