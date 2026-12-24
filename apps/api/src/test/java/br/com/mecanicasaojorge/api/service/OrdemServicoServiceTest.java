package br.com.mecanicasaojorge.api.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.mecanicasaojorge.api.dto.OrdemServicoCreateRequest;
import br.com.mecanicasaojorge.api.dto.OrdemServicoListResponse;
import br.com.mecanicasaojorge.api.dto.OrdemServicoResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.entity.Cliente;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.StatusOS;
import br.com.mecanicasaojorge.api.entity.Veiculo;
import br.com.mecanicasaojorge.api.exception.ClienteNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.PrevisaoEntregaNoPassadoException;
import br.com.mecanicasaojorge.api.exception.VeiculoDeOutroClienteException;
import br.com.mecanicasaojorge.api.exception.VeiculoNaoEncontradoException;
import br.com.mecanicasaojorge.api.mapper.OrdemServicoMapper;
import br.com.mecanicasaojorge.api.repository.ClienteRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoServicoRepository;
import br.com.mecanicasaojorge.api.repository.VeiculoRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/** Abertura de OS (F18) e montagem da pagina da lista (ADR-037). */
class OrdemServicoServiceTest {

  private final OrdemServicoRepository repository = mock(OrdemServicoRepository.class);
  private final OrdemServicoMapper mapper = Mappers.getMapper(OrdemServicoMapper.class);
  private final ClienteRepository clienteRepository = mock(ClienteRepository.class);
  private final VeiculoRepository veiculoRepository = mock(VeiculoRepository.class);

  /** 02:00 UTC do dia 25 ainda e 23:00 do dia 24 em Sao Paulo. */
  private final OrdemServicoService service =
      new OrdemServicoService(
          repository,
          clienteRepository,
          veiculoRepository,
          mapper,
          mock(OrdemServicoServicoRepository.class),
          mock(OrdemServicoPecaRepository.class),
          Clock.fixed(Instant.parse("2026-12-25T02:00:00Z"), ZoneOffset.UTC));

  private static final LocalDate HOJE_EM_SAO_PAULO = LocalDate.of(2026, 12, 24);

  @Test
  void shouldSaveOpenOrderWithZeroedValuesWhenRequestIsValid() {
    Cliente cliente = Cliente.builder().id(7L).nome("Ana Exemplo").build();
    existem(cliente, veiculoDe(cliente));
    when(repository.saveAndFlush(any())).thenAnswer(chamada -> chamada.getArgument(0));

    OrdemServicoResponse resposta = service.criar(pedido(HOJE_EM_SAO_PAULO.plusDays(3)), "u1");

    ArgumentCaptor<OrdemServico> salva = ArgumentCaptor.forClass(OrdemServico.class);
    verify(repository).saveAndFlush(salva.capture());
    assertThat(salva.getValue().getId()).isNull();
    assertThat(salva.getValue().getStatus()).isEqualTo(StatusOS.ABERTA);
    assertThat(salva.getValue().getDataAbertura()).isNull();
    assertThat(salva.getValue().getCliente()).isSameAs(cliente);
    assertThat(salva.getValue().getDescricaoProblema()).isEqualTo("Freio falhando");
    assertThat(salva.getValue().getDataPrevisaoEntrega()).isEqualTo(HOJE_EM_SAO_PAULO.plusDays(3));
    assertThat(
            List.of(
                salva.getValue().getSubtotalServicos(),
                salva.getValue().getSubtotalPecas(),
                salva.getValue().getDesconto(),
                salva.getValue().getValorTotal()))
        .allSatisfy(valor -> assertThat(valor).isEqualByComparingTo(BigDecimal.ZERO));
    assertThat(resposta.status()).isEqualTo(StatusOS.ABERTA);
    assertThat(resposta.toString()).doesNotContain("Freio", "Ana");
  }

  @Test
  void shouldAcceptForecastWhenItIsTodayInSaoPauloAndYesterdayInUtc() {
    Cliente cliente = Cliente.builder().id(7L).build();
    existem(cliente, veiculoDe(cliente));
    when(repository.saveAndFlush(any())).thenAnswer(chamada -> chamada.getArgument(0));

    assertThat(service.criar(pedido(HOJE_EM_SAO_PAULO), "u1").previsaoEntrega())
        .isEqualTo(HOJE_EM_SAO_PAULO);
  }

  @Test
  void shouldRejectForecastWhenItIsBeforeTodayInSaoPaulo() {
    OrdemServicoCreateRequest pedido = pedido(HOJE_EM_SAO_PAULO.minusDays(1));

    assertThatThrownBy(() -> service.criar(pedido, "u1"))
        .isInstanceOf(PrevisaoEntregaNoPassadoException.class);
    verify(repository, never()).saveAndFlush(any());
  }

  @Test
  void shouldThrowNotFoundWhenClientDoesNotExist() {
    OrdemServicoCreateRequest pedido = pedido(HOJE_EM_SAO_PAULO);

    assertThatThrownBy(() -> service.criar(pedido, "u1"))
        .isInstanceOf(ClienteNaoEncontradoException.class)
        .hasMessage("Cliente não encontrado");
    verify(repository, never()).saveAndFlush(any());
  }

  @Test
  void shouldThrowNotFoundWhenVehicleDoesNotExist() {
    when(clienteRepository.findById(7L)).thenReturn(Optional.of(Cliente.builder().id(7L).build()));
    OrdemServicoCreateRequest pedido = pedido(HOJE_EM_SAO_PAULO);

    assertThatThrownBy(() -> service.criar(pedido, "u1"))
        .isInstanceOf(VeiculoNaoEncontradoException.class)
        .hasMessage("Veículo não encontrado");
    verify(repository, never()).saveAndFlush(any());
  }

  @Test
  void shouldRejectVehicleWhenItBelongsToAnotherClient() {
    Cliente informado = Cliente.builder().id(7L).build();
    existem(informado, veiculoDe(Cliente.builder().id(8L).build()));
    OrdemServicoCreateRequest pedido = pedido(HOJE_EM_SAO_PAULO);

    assertThatThrownBy(() -> service.criar(pedido, "u1"))
        .isInstanceOf(VeiculoDeOutroClienteException.class)
        .hasMessage("Veículo não pertence ao cliente informado");
    verify(repository, never()).saveAndFlush(any());
  }

  private static OrdemServicoCreateRequest pedido(LocalDate previsao) {
    return new OrdemServicoCreateRequest(7L, 12L, "  Freio falhando  ", previsao);
  }

  private static Veiculo veiculoDe(Cliente dono) {
    return Veiculo.builder().id(12L).cliente(dono).placa("ABC1D23").modelo("Gol").build();
  }

  private void existem(Cliente cliente, Veiculo veiculo) {
    when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));
    when(veiculoRepository.findById(veiculo.getId())).thenReturn(Optional.of(veiculo));
  }

  @Test
  void shouldPassNullPatternsAndFixedSortWhenThereIsNoFilter() {
    when(repository.buscar(any(), any(), any(), any())).thenReturn(Page.empty());

    service.listar(null, "   ", 0, 20, "u1");

    ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
    verify(repository).buscar(isNull(), isNull(), isNull(), pageable.capture());
    assertThat(pageable.getValue().getSort())
        .isEqualTo(Sort.by(Sort.Order.desc("dataAbertura"), Sort.Order.desc("id")));
  }

  @Test
  void shouldPassStatusAndNormalizedPatternsWhenFilterAndTermAreGiven() {
    when(repository.buscar(any(), any(), any(), any())).thenReturn(Page.empty());

    service.listar(StatusOS.ABERTA, " abc-12 ", 1, 10, "u1");

    ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
    verify(repository)
        .buscar(
            org.mockito.ArgumentMatchers.eq(StatusOS.ABERTA),
            org.mockito.ArgumentMatchers.eq("%abc-12%"),
            org.mockito.ArgumentMatchers.eq("%ABC12%"),
            pageable.capture());
    assertThat(pageable.getValue().getPageNumber()).isEqualTo(1);
    assertThat(pageable.getValue().getPageSize()).isEqualTo(10);
  }

  @Test
  void shouldMapOrderWithMinimalClientAndVehicleWhenListing() {
    Cliente cliente = Cliente.builder().id(7L).nome("Ana Exemplo").cpf("12345678901").build();
    Veiculo veiculo = Veiculo.builder().id(12L).placa("ABC1D23").modelo("Gol").marca("VW").build();
    OrdemServico ordem =
        OrdemServico.builder()
            .id(101L)
            .cliente(cliente)
            .veiculo(veiculo)
            .status(StatusOS.ABERTA)
            .valorTotal(new BigDecimal("0.00"))
            .dataAbertura(OffsetDateTime.of(2026, 11, 24, 9, 30, 0, 0, ZoneOffset.ofHours(-3)))
            .build();
    when(repository.buscar(any(), any(), any(), any()))
        .thenReturn(new PageImpl<>(List.of(ordem), PageRequest.of(0, 20), 1));

    PaginaResponse<OrdemServicoListResponse> pagina = service.listar(null, null, 0, 20, "u1");

    OrdemServicoListResponse item = pagina.itens().get(0);
    assertThat(item.dataAbertura().toString()).isEqualTo("2026-11-24T12:30:00Z");
    assertThat(item.previsaoEntrega()).isNull();
    assertThat(item.cliente().nome()).isEqualTo("Ana Exemplo");
    assertThat(item.veiculo().placa()).isEqualTo("ABC1D23");
    assertThat(item.toString()).doesNotContain("Ana", "ABC1D23");
    assertThat(pagina.totalItens()).isEqualTo(1);
  }
}
