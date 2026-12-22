package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * PUT /api/v1/pecas/{id} contra MySQL 8.4 real, com todas as migrations pelo Flyway (F15, US-CAT-22
 * a US-CAT-24C). O item de OS e semeado por SQL, sem gravar o subtotal gerado.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@Testcontainers
class PecaAtualizarIT {

  private static final String URL = "/api/v1/pecas/";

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

  private long pecaId;

  @BeforeEach
  void setUp() {
    jdbcTemplate.update("DELETE FROM ordens_servico_pecas");
    jdbcTemplate.update("DELETE FROM ordens_servico");
    jdbcTemplate.update("DELETE FROM veiculos");
    jdbcTemplate.update("DELETE FROM clientes");
    jdbcTemplate.update("DELETE FROM movimentacoes_estoque");
    jdbcTemplate.update("DELETE FROM pecas");
    jdbcTemplate.update("DELETE FROM usuarios");
    jdbcTemplate.update(
        "INSERT INTO usuarios (id, nome, email, senha_hash, perfil) "
            + "VALUES (3, 'Teste', 'it@oficina.test', 'x', 'FUNCIONARIO')");
    pecaId = inserirPeca("Filtro de óleo", "FO-100", "18.50", "25.00", 3, 2);
  }

  // US-CAT-22
  @Test
  void shouldReturn200AndUpdateFourFieldsKeepingQuantityWhenPayloadIsValid() throws Exception {
    enviar(pecaId, json("  Filtro de óleo novo ", "20.00", "30.00", "4"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(pecaId))
        .andExpect(jsonPath("$.nome").value("Filtro de óleo novo"))
        .andExpect(jsonPath("$.codigo").value("FO-100"))
        .andExpect(jsonPath("$.custo").value(20.0))
        .andExpect(jsonPath("$.precoVenda").value(30.0))
        .andExpect(jsonPath("$.quantidadeEstoque").value(3))
        .andExpect(jsonPath("$.estoqueMinimo").value(4))
        .andExpect(jsonPath("$.ativo").value(true));

    Map<String, Object> linha = linha(pecaId);
    assertThat(linha.get("nome")).isEqualTo("Filtro de óleo novo");
    assertThat((BigDecimal) linha.get("custo")).isEqualByComparingTo("20.00");
    assertThat((BigDecimal) linha.get("preco_venda")).isEqualByComparingTo("30.00");
    assertThat(linha.get("estoque_minimo")).isEqualTo(4);
    assertThat(linha.get("quantidade_estoque")).isEqualTo(3);
  }

  @Test
  void shouldAcceptSellingPriceBelowCost() throws Exception {
    enviar(pecaId, json("Filtro", "50.00", "10.00", "2"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.precoVenda").value(10.0));
  }

  // US-CAT-22B
  @Test
  void shouldFlagLowStockInListingWhenMinimumIsRaisedAboveQuantity() throws Exception {
    listar().andExpect(jsonPath("$.itens[0].estoqueBaixo").value(false));

    enviar(pecaId, json("Filtro de óleo", "18.50", "25.00", "5"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.estoqueBaixo").value(true));

    listar()
        .andExpect(jsonPath("$.itens[0].id").value(pecaId))
        .andExpect(jsonPath("$.itens[0].quantidadeEstoque").value(3))
        .andExpect(jsonPath("$.itens[0].estoqueMinimo").value(5))
        .andExpect(jsonPath("$.itens[0].estoqueBaixo").value(true));
  }

  // US-CAT-22C
  @Test
  void shouldKeepFrozenValueOfOrderItemWhenCatalogPriceChanges() throws Exception {
    long ordemId = inserirOrdem();
    jdbcTemplate.update(
        "INSERT INTO ordens_servico_pecas (ordem_id, peca_id, valor_unitario_cobrado, quantidade) "
            + "VALUES (?, ?, 25.00, 2)",
        ordemId,
        pecaId);

    enviar(pecaId, json("Filtro de óleo", "18.50", "99.90", "2")).andExpect(status().isOk());

    Map<String, Object> item =
        jdbcTemplate.queryForMap(
            "SELECT valor_unitario_cobrado, quantidade, subtotal FROM ordens_servico_pecas "
                + "WHERE ordem_id = ?",
            ordemId);
    assertThat((BigDecimal) item.get("valor_unitario_cobrado")).isEqualByComparingTo("25.00");
    assertThat(item.get("quantidade")).isEqualTo(2);
    assertThat((BigDecimal) item.get("subtotal")).isEqualByComparingTo("50.00");
    assertThat((BigDecimal) linha(pecaId).get("preco_venda")).isEqualByComparingTo("99.90");
  }

  // US-PEC-08 (critério 18): valor e null explícito respondem 400 e o banco não muda.
  @ParameterizedTest
  @CsvSource({
    "codigo,'\"OUTRO-999\"'",
    "codigo,null",
    "quantidade,500",
    "quantidade,null",
    "quantidadeEstoque,500",
    "quantidadeEstoque,null",
    "quantidadeInicial,500",
    "quantidadeInicial,null"
  })
  void shouldReturn400WithFieldAndKeyAndKeepRowWhenNonEditableFieldIsSent(
      String campo, String valor) throws Exception {
    Map<String, Object> antes = linha(pecaId);
    int movimentacoesAntes = contarMovimentacoes();
    String corpo =
        "{\"nome\": \"Filtro novo\", \"custo\": 20.00, \"precoVenda\": 30.00, "
            + "\"estoqueMinimo\": 2, \"%s\": %s}".formatted(campo, valor);

    enviar(pecaId, corpo)
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value(campo))
        .andExpect(jsonPath("$.erros[0].chave").value("peca.form." + campo + ".naoEditavel"));

    assertThat(linha(pecaId)).isEqualTo(antes);
    assertThat(contarMovimentacoes()).isEqualTo(movimentacoesAntes);
  }

  // US-CAT-23B: campos desconhecidos fora dos quatro (id, ativo) seguem ignorados.
  @Test
  void shouldIgnoreAtivoAndIdWhenSentInPayload() throws Exception {
    String corpo =
        """
        {"id": 999, "nome": "Filtro novo", "custo": 20.00, "precoVenda": 30.00,
         "estoqueMinimo": 2, "ativo": false}""";

    enviar(pecaId, corpo)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(pecaId))
        .andExpect(jsonPath("$.ativo").value(true));

    assertThat(linha(pecaId).get("ativo")).isIn(true, 1);
  }

  // US-CAT-24
  @Test
  void shouldReturn404PecaNaoEncontradaWithStandardBodyWhenIdDoesNotExist() throws Exception {
    enviar(999_999L, json("Qualquer", "1.00", "1.00", "1"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.status").value(404))
        .andExpect(jsonPath("$.codigo").value("PECA_NAO_ENCONTRADA"))
        .andExpect(jsonPath("$.timestamp").exists())
        .andExpect(jsonPath("$.erro").exists())
        .andExpect(jsonPath("$.mensagem").exists())
        .andExpect(jsonPath("$.path").value(URL + "999999"));
  }

  // US-CAT-24B
  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "'   '|18.50|25.00|2|nome|peca.form.nome.obrigatorio",
        "Novo|-1.00|25.00|2|custo|peca.form.custo.invalido",
        "Novo|18.50|-1.00|2|precoVenda|peca.form.precoVenda.invalido",
        "Novo|18.50|25.00|-1|estoqueMinimo|peca.form.estoqueMinimo.invalido",
        "Novo|18.505|25.00|2|custo|peca.form.custo.invalido",
        "Novo|18.50|25.00|null|estoqueMinimo|peca.form.estoqueMinimo.invalido"
      })
  void shouldReturn400WithFieldKeyAndLeaveRowUnchangedWhenFieldIsInvalid(
      String nome, String custo, String preco, String minimo, String campo, String chave)
      throws Exception {
    enviar(pecaId, json(nome, custo, preco, minimo))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros[0].campo").value(campo))
        .andExpect(jsonPath("$.erros[0].chave").value(chave));

    Map<String, Object> linha = linha(pecaId);
    assertThat(linha.get("nome")).isEqualTo("Filtro de óleo");
    assertThat((BigDecimal) linha.get("custo")).isEqualByComparingTo("18.50");
    assertThat((BigDecimal) linha.get("preco_venda")).isEqualByComparingTo("25.00");
    assertThat(linha.get("estoque_minimo")).isEqualTo(2);
  }

  // US-CAT-24C
  @Test
  void shouldReturn401AndLeaveRowUnchangedWhenTokenIsMissing() throws Exception {
    mockMvc
        .perform(
            put(URL + pecaId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("Hackeado", "1.00", "1.00", "9")))
        .andExpect(status().isUnauthorized());

    assertThat(linha(pecaId).get("nome")).isEqualTo("Filtro de óleo");
  }

  // Instrucao do comandante: saldo e historico de movimentacao nao mudam na edicao.
  @Test
  void shouldKeepBalanceAndMovementHistoryUntouchedWhenPecaIsEdited() throws Exception {
    jdbcTemplate.update(
        "INSERT INTO movimentacoes_estoque (peca_id, usuario_id, tipo, quantidade, "
            + "quantidade_anterior, quantidade_posterior, data_movimento, motivo) "
            + "VALUES (?, 3, 'ENTRADA', 3, 0, 3, NOW(), 'Estoque inicial')",
        pecaId);
    List<Map<String, Object>> antes =
        jdbcTemplate.queryForList("SELECT * FROM movimentacoes_estoque ORDER BY id");

    enviar(pecaId, json("Filtro de óleo", "20.00", "30.00", "9")).andExpect(status().isOk());

    assertThat(jdbcTemplate.queryForList("SELECT * FROM movimentacoes_estoque ORDER BY id"))
        .isEqualTo(antes)
        .hasSize(1);
    assertThat(linha(pecaId).get("quantidade_estoque")).isEqualTo(3);
  }

  @Test
  void shouldReturn400WithEveryInvalidFieldAndLeaveRowUnchangedWhenSeveralFieldsAreInvalid()
      throws Exception {
    enviar(pecaId, json("   ", "-1.00", "-2.00", "-3"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros.length()").value(4));

    assertThat(linha(pecaId).get("nome")).isEqualTo("Filtro de óleo");
    assertThat(linha(pecaId).get("estoque_minimo")).isEqualTo(2);
  }

  @Test
  void shouldReturn400CorpoInvalidoWithoutEchoingValueWhenJsonIsMalformed() throws Exception {
    enviar(pecaId, "{\"nome\": \"Segredo-XYZ\", ")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("CORPO_INVALIDO"))
        .andExpect(content().string(not(containsString("Segredo-XYZ"))));

    assertThat(linha(pecaId).get("nome")).isEqualTo("Filtro de óleo");
  }

  @Test
  void shouldReturn400ValidationPerFieldWhenDeclaredFieldHasWrongType() throws Exception {
    enviar(pecaId, "{\"nome\": 123, \"custo\": \"abc\", \"precoVenda\": 1, \"estoqueMinimo\": 1}")
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.codigo").value("VALIDACAO_CAMPO"))
        .andExpect(jsonPath("$.erros.length()").value(2))
        .andExpect(
            jsonPath("$.erros[?(@.campo=='nome')].chave").value("peca.form.nome.obrigatorio"))
        .andExpect(
            jsonPath("$.erros[?(@.campo=='custo')].chave").value("peca.form.custo.invalido"));

    assertThat(linha(pecaId).get("nome")).isEqualTo("Filtro de óleo");
  }

  @Test
  void shouldReturn400WhenMinimumStockIsFractional() throws Exception {
    enviar(pecaId, json("Filtro", "18.50", "25.00", "2.5")).andExpect(status().isBadRequest());

    assertThat(linha(pecaId).get("estoque_minimo")).isEqualTo(2);
  }

  @Test
  void shouldReturn400WhenCostIsZero() throws Exception {
    enviar(pecaId, json("Filtro", "0.00", "25.00", "2"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.erros[0].campo").value("custo"));
  }

  @Test
  void shouldReturn415AndLeaveRowUnchangedWhenContentTypeIsNotJson() throws Exception {
    mockMvc
        .perform(
            put(URL + pecaId).contentType(MediaType.TEXT_PLAIN).content("nome=x").with(token()))
        .andExpect(status().isUnsupportedMediaType())
        .andExpect(jsonPath("$.codigo").value("TIPO_CONTEUDO_NAO_SUPORTADO"));

    assertThat(linha(pecaId).get("nome")).isEqualTo("Filtro de óleo");
  }

  @Test
  void shouldReturn400WhenIdIsNotNumeric() throws Exception {
    mockMvc
        .perform(
            put(URL + "abc")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("Filtro", "1.00", "1.00", "1"))
                .with(token()))
        .andExpect(status().isBadRequest());
  }

  @Test
  void shouldReturn401WhenTokenIsInvalid() throws Exception {
    mockMvc
        .perform(
            put(URL + pecaId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("Hackeado", "1.00", "1.00", "9"))
                .header("Authorization", "Bearer token.invalido.aqui"))
        .andExpect(status().isUnauthorized());

    assertThat(linha(pecaId).get("nome")).isEqualTo("Filtro de óleo");
  }

  @Test
  void shouldReturn401BeforeValidationWhenTokenIsMissingAndPayloadIsInvalid() throws Exception {
    mockMvc
        .perform(
            put(URL + pecaId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("   ", "-1", "-1", "-1")))
        .andExpect(status().isUnauthorized());
  }

  private ResultActions enviar(long id, String corpo) throws Exception {
    return mockMvc.perform(
        put(URL + id).contentType(MediaType.APPLICATION_JSON).content(corpo).with(token()));
  }

  private ResultActions listar() throws Exception {
    return mockMvc.perform(get("/api/v1/pecas").with(token())).andExpect(status().isOk());
  }

  private static RequestPostProcessor token() {
    return jwt().jwt(j -> j.subject("3"));
  }

  private int contarMovimentacoes() {
    return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM movimentacoes_estoque", Integer.class);
  }

  private Map<String, Object> linha(long id) {
    return jdbcTemplate.queryForMap("SELECT * FROM pecas WHERE id = ?", id);
  }

  private long inserirPeca(
      String nome, String codigo, String custo, String preco, int quantidade, int minimo) {
    jdbcTemplate.update(
        "INSERT INTO pecas (nome, codigo, custo, preco_venda, quantidade_estoque, estoque_minimo, "
            + "ativo) VALUES (?, ?, ?, ?, ?, ?, TRUE)",
        nome,
        codigo,
        custo,
        preco,
        quantidade,
        minimo);
    return jdbcTemplate.queryForObject("SELECT id FROM pecas WHERE codigo = ?", Long.class, codigo);
  }

  private long inserirOrdem() {
    jdbcTemplate.update("INSERT INTO clientes (nome) VALUES ('Cliente IT')");
    long clienteId = jdbcTemplate.queryForObject("SELECT MAX(id) FROM clientes", Long.class);
    jdbcTemplate.update(
        "INSERT INTO veiculos (cliente_id, placa, modelo, marca) VALUES (?, 'ABC1D23', 'Gol', 'VW')",
        clienteId);
    long veiculoId = jdbcTemplate.queryForObject("SELECT MAX(id) FROM veiculos", Long.class);
    jdbcTemplate.update(
        "INSERT INTO ordens_servico (cliente_id, veiculo_id, status) VALUES (?, ?, 'ABERTA')",
        clienteId,
        veiculoId);
    return jdbcTemplate.queryForObject("SELECT MAX(id) FROM ordens_servico", Long.class);
  }

  private static String json(String nome, String custo, String preco, String minimo) {
    return """
        {"nome": "%s", "custo": %s, "precoVenda": %s, "estoqueMinimo": %s}"""
        .formatted(nome, custo, preco, minimo);
  }
}
