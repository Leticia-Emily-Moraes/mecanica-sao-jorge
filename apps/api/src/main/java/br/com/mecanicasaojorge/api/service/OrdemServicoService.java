package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.OrdemServicoCreateRequest;
import br.com.mecanicasaojorge.api.dto.OrdemServicoDetalheResponse;
import br.com.mecanicasaojorge.api.dto.OrdemServicoListResponse;
import br.com.mecanicasaojorge.api.dto.OrdemServicoResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.entity.Cliente;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.StatusOS;
import br.com.mecanicasaojorge.api.entity.Veiculo;
import br.com.mecanicasaojorge.api.exception.ClienteNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEncontradaException;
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
import java.time.LocalDate;
import java.time.ZoneId;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Regras de negocio das ordens de servico: listagem (F06a), abertura (F18) e detalhe (F19). */
@Service
public class OrdemServicoService {

  private static final Logger LOG = LoggerFactory.getLogger(OrdemServicoService.class);

  private static final Sort ORDEM_PADRAO =
      Sort.by(Sort.Order.desc("dataAbertura"), Sort.Order.desc("id"));

  private static final ZoneId FUSO_DA_OFICINA = ZoneId.of("America/Sao_Paulo");

  private static final BigDecimal ZERO = new BigDecimal("0.00");

  private final OrdemServicoRepository ordemServicoRepository;
  private final ClienteRepository clienteRepository;
  private final VeiculoRepository veiculoRepository;
  private final OrdemServicoMapper ordemServicoMapper;
  private final OrdemServicoServicoRepository itemServicoRepository;
  private final OrdemServicoPecaRepository itemPecaRepository;
  private final Clock clock;

  public OrdemServicoService(
      OrdemServicoRepository ordemServicoRepository,
      ClienteRepository clienteRepository,
      VeiculoRepository veiculoRepository,
      OrdemServicoMapper ordemServicoMapper,
      OrdemServicoServicoRepository itemServicoRepository,
      OrdemServicoPecaRepository itemPecaRepository,
      Clock clock) {
    this.itemServicoRepository = itemServicoRepository;
    this.itemPecaRepository = itemPecaRepository;
    this.ordemServicoRepository = ordemServicoRepository;
    this.clienteRepository = clienteRepository;
    this.veiculoRepository = veiculoRepository;
    this.ordemServicoMapper = ordemServicoMapper;
    this.clock = clock;
  }

  /**
   * Abre a OS com status ABERTA e valores zerados; a data de abertura vem do banco. O mesmo veiculo
   * pode ter varias OS em aberto. A descricao nunca vai para o log.
   *
   * @throws PrevisaoEntregaNoPassadoException previsao anterior a hoje em Sao Paulo (400)
   * @throws ClienteNaoEncontradoException cliente inexistente (404)
   * @throws VeiculoNaoEncontradoException veiculo inexistente (404)
   * @throws VeiculoDeOutroClienteException veiculo de outro cliente (422)
   */
  @Transactional
  public OrdemServicoResponse criar(OrdemServicoCreateRequest request, String usuarioId) {
    if (request.previsaoEntrega().isBefore(LocalDate.now(clock.withZone(FUSO_DA_OFICINA)))) {
      throw new PrevisaoEntregaNoPassadoException();
    }
    Cliente cliente =
        clienteRepository
            .findById(request.clienteId())
            .orElseThrow(ClienteNaoEncontradoException::new);
    Veiculo veiculo =
        veiculoRepository
            .findById(request.veiculoId())
            .orElseThrow(VeiculoNaoEncontradoException::new);
    if (!veiculo.getCliente().getId().equals(cliente.getId())) {
      throw new VeiculoDeOutroClienteException();
    }

    OrdemServico nova = ordemServicoMapper.toEntity(request, cliente, veiculo);
    nova.setStatus(StatusOS.ABERTA);
    nova.setSubtotalServicos(ZERO);
    nova.setSubtotalPecas(ZERO);
    nova.setDesconto(ZERO);
    nova.setValorTotal(ZERO);
    OrdemServico salva = ordemServicoRepository.saveAndFlush(nova);

    LOG.info(
        "ordens-servico.criar ordemId={} clienteId={} veiculoId={} usuarioId={}",
        salva.getId(),
        cliente.getId(),
        veiculo.getId(),
        usuarioId);
    return ordemServicoMapper.toResponse(salva);
  }

  /**
   * Detalhe da OS em tres consultas no mesmo snapshot (ADR-060, regra 11). Sem lock.
   *
   * @throws OrdemServicoNaoEncontradaException OS inexistente (404)
   */
  @Transactional(readOnly = true)
  public OrdemServicoDetalheResponse detalhar(Long id) {
    OrdemServico ordem =
        ordemServicoRepository
            .buscarDetalhe(id)
            .orElseThrow(OrdemServicoNaoEncontradaException::new);
    return ordemServicoMapper.toDetalhe(
        ordem, itemServicoRepository.listarPorOrdem(id), itemPecaRepository.listarPorOrdem(id));
  }

  /**
   * Lista OS da mais recente para a mais antiga (desempate por id), com filtro opcional de status e
   * busca por trecho do nome do cliente ou da placa. Os limites de {@code page} e {@code size} sao
   * validados no controller. O termo nunca vai para o log.
   *
   * @param status filtro exato; {@code null} lista todos os status
   * @param q termo bruto; ausente, vazio ou em branco lista sem busca
   * @param usuarioId identificador de quem listou, so para rastreio no log
   */
  @Transactional(readOnly = true)
  public PaginaResponse<OrdemServicoListResponse> listar(
      StatusOS status, String q, int page, int size, String usuarioId) {
    TermoBusca termo = TermoBusca.de(q);
    Page<OrdemServico> resultado =
        Paginacao.paginar(
            page,
            size,
            ORDEM_PADRAO,
            pageable ->
                ordemServicoRepository.buscar(
                    status, termo.padraoTexto(), termo.padraoPlaca(), pageable));

    LOG.info(
        "ordens-servico.listar qLen={} status={} page={} size={} total={} usuarioId={}",
        termo.tamanho(),
        status,
        page,
        size,
        resultado.getTotalElements(),
        usuarioId);
    return PaginaResponse.de(resultado.map(ordemServicoMapper::toListResponse));
  }
}
