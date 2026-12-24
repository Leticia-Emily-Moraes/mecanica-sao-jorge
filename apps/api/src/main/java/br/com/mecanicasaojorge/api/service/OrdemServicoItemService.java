package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.DescontoRequest;
import br.com.mecanicasaojorge.api.dto.ItemPecaRequest;
import br.com.mecanicasaojorge.api.dto.ItemServicoRequest;
import br.com.mecanicasaojorge.api.dto.OrdemServicoDetalheResponse;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.OrdemServicoPeca;
import br.com.mecanicasaojorge.api.entity.OrdemServicoServico;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.Servico;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.exception.DescontoImpedeRemocaoException;
import br.com.mecanicasaojorge.api.exception.DescontoMaiorQueItensException;
import br.com.mecanicasaojorge.api.exception.EstoqueInsuficienteNaOrdemException;
import br.com.mecanicasaojorge.api.exception.ItemOrdemServicoNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEditavelException;
import br.com.mecanicasaojorge.api.exception.OrdemServicoNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.PecaInativaException;
import br.com.mecanicasaojorge.api.exception.PecaNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.ServicoInativoException;
import br.com.mecanicasaojorge.api.exception.ServicoNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.TokenInvalidoException;
import br.com.mecanicasaojorge.api.exception.ValorOrdemAcimaDoLimiteException;
import br.com.mecanicasaojorge.api.repository.OrdemServicoPecaRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoRepository;
import br.com.mecanicasaojorge.api.repository.OrdemServicoServicoRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import br.com.mecanicasaojorge.api.repository.ServicoRepository;
import java.math.BigDecimal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Itens e desconto da OS (F19). Todo metodo de escrita comeca pelo lock da OS e, na peca, trava a
 * peca depois (ADR-060). Item, saldo, movimentacao e total sao confirmados ou desfeitos juntos. O
 * log leva so ids e valores; nunca nome, placa ou descricao.
 */
@Service
public class OrdemServicoItemService {

  private static final Logger LOG = LoggerFactory.getLogger(OrdemServicoItemService.class);

  /** Maior valor que cabe em DECIMAL(10,2). */
  private static final BigDecimal VALOR_MAXIMO = new BigDecimal("99999999.99");

  private final OrdemServicoRepository ordemServicoRepository;
  private final OrdemServicoServicoRepository itemServicoRepository;
  private final OrdemServicoPecaRepository itemPecaRepository;
  private final ServicoRepository servicoRepository;
  private final PecaRepository pecaRepository;
  private final MovimentacaoEstoqueService movimentacaoEstoqueService;
  private final OrdemServicoService ordemServicoService;

  public OrdemServicoItemService(
      OrdemServicoRepository ordemServicoRepository,
      OrdemServicoServicoRepository itemServicoRepository,
      OrdemServicoPecaRepository itemPecaRepository,
      ServicoRepository servicoRepository,
      PecaRepository pecaRepository,
      MovimentacaoEstoqueService movimentacaoEstoqueService,
      OrdemServicoService ordemServicoService) {
    this.ordemServicoRepository = ordemServicoRepository;
    this.itemServicoRepository = itemServicoRepository;
    this.itemPecaRepository = itemPecaRepository;
    this.servicoRepository = servicoRepository;
    this.pecaRepository = pecaRepository;
    this.movimentacaoEstoqueService = movimentacaoEstoqueService;
    this.ordemServicoService = ordemServicoService;
  }

  /** Inclui um item de servico com o valor atual do catalogo. */
  @Transactional
  public OrdemServicoDetalheResponse incluirServico(
      Long ordemId, ItemServicoRequest request, String usuarioId) {
    OrdemServico ordem = travarEditavel(ordemId);
    Servico servico =
        servicoRepository
            .findById(request.servicoId())
            .orElseThrow(ServicoNaoEncontradoException::new);
    if (!servico.isAtivo()) {
      throw new ServicoInativoException();
    }
    conferirLimite(ordemId, servico.getValorPadraoMaoObra(), request.quantidade());
    OrdemServicoServico item =
        itemServicoRepository.saveAndFlush(
            OrdemServicoServico.builder()
                .ordem(ordem)
                .servico(servico)
                .valorCobrado(servico.getValorPadraoMaoObra())
                .quantidade(request.quantidade())
                .build());
    recalcularTotais(ordem);
    LOG.info(
        "ordens-servico.itens.incluirServico ordemId={} itemId={} servicoId={} usuarioId={}",
        ordemId,
        item.getId(),
        servico.getId(),
        usuarioId);
    return ordemServicoService.detalhar(ordemId);
  }

  /**
   * Inclui um item de peca com o preco de venda atual, baixando o estoque por uma SAIDA ligada a
   * OS.
   */
  @Transactional
  public OrdemServicoDetalheResponse incluirPeca(
      Long ordemId, ItemPecaRequest request, String usuarioId) {
    Long autor = lerUsuarioId(usuarioId);
    OrdemServico ordem = travarEditavel(ordemId);
    Peca peca =
        pecaRepository
            .buscarParaAtualizar(request.pecaId())
            .orElseThrow(PecaNaoEncontradaException::new);
    if (!peca.isAtivo()) {
      throw new PecaInativaException();
    }
    int quantidade = request.quantidade();
    conferirLimite(ordemId, peca.getPrecoVenda(), quantidade);
    if (quantidade > peca.getQuantidadeEstoque()) {
      throw new EstoqueInsuficienteNaOrdemException();
    }
    OrdemServicoPeca item =
        itemPecaRepository.saveAndFlush(
            OrdemServicoPeca.builder()
                .ordem(ordem)
                .peca(peca)
                .valorUnitarioCobrado(peca.getPrecoVenda())
                .quantidade(quantidade)
                .build());
    movimentacaoEstoqueService.registrar(
        peca, TipoMovimentacao.SAIDA, -quantidade, "Uso na OS " + ordemId, autor, ordem);
    recalcularTotais(ordem);
    LOG.info(
        "ordens-servico.itens.incluirPeca ordemId={} itemId={} pecaId={} usuarioId={}",
        ordemId,
        item.getId(),
        peca.getId(),
        usuarioId);
    return ordemServicoService.detalhar(ordemId);
  }

  /** Remove um item de servico; nao mexe no estoque. */
  @Transactional
  public void removerServico(Long ordemId, Long itemId, String usuarioId) {
    OrdemServico ordem = travarEditavel(ordemId);
    OrdemServicoServico item =
        itemServicoRepository
            .findByIdAndOrdemId(itemId, ordemId)
            .orElseThrow(ItemOrdemServicoNaoEncontradoException::new);
    itemServicoRepository.delete(item);
    itemServicoRepository.flush();
    recalcularAposRemocao(ordem);
    LOG.info(
        "ordens-servico.itens.removerServico ordemId={} itemId={} usuarioId={}",
        ordemId,
        itemId,
        usuarioId);
  }

  /** Remove um item de peca e estorna a quantidade por uma ENTRADA ligada a OS. */
  @Transactional
  public void removerPeca(Long ordemId, Long itemId, String usuarioId) {
    Long autor = lerUsuarioId(usuarioId);
    OrdemServico ordem = travarEditavel(ordemId);
    OrdemServicoPeca item =
        itemPecaRepository
            .findByIdAndOrdemId(itemId, ordemId)
            .orElseThrow(ItemOrdemServicoNaoEncontradoException::new);
    Peca peca =
        pecaRepository
            .buscarParaAtualizar(item.getPeca().getId())
            .orElseThrow(PecaNaoEncontradaException::new);
    int quantidade = item.getQuantidade();
    itemPecaRepository.delete(item);
    itemPecaRepository.flush();
    recalcularAposRemocao(ordem);
    movimentacaoEstoqueService.registrar(
        peca, TipoMovimentacao.ENTRADA, quantidade, "Estorno da OS " + ordemId, autor, ordem);
    LOG.info(
        "ordens-servico.itens.removerPeca ordemId={} itemId={} pecaId={} usuarioId={}",
        ordemId,
        itemId,
        peca.getId(),
        usuarioId);
  }

  /** Troca o desconto em reais; o teto e a soma dos subtotais lidos do banco. */
  @Transactional
  public OrdemServicoDetalheResponse aplicarDesconto(
      Long ordemId, DescontoRequest request, String usuarioId) {
    OrdemServico ordem = travarEditavel(ordemId);
    BigDecimal anterior = ordem.getDesconto();
    BigDecimal desconto = request.desconto().setScale(2);
    ordem.setDesconto(desconto);
    if (recalcularTotais(ordem).signum() < 0) {
      throw new DescontoMaiorQueItensException();
    }
    LOG.info(
        "ordens-servico.desconto ordemId={} anterior={} novo={} usuarioId={}",
        ordemId,
        anterior,
        desconto,
        usuarioId);
    return ordemServicoService.detalhar(ordemId);
  }

  /** Primeira consulta de toda escrita (ADR-060, regra 2). */
  private OrdemServico travarEditavel(Long ordemId) {
    OrdemServico ordem =
        ordemServicoRepository
            .buscarParaAtualizar(ordemId)
            .orElseThrow(OrdemServicoNaoEncontradaException::new);
    if (!ordem.getStatus().permiteAlteracao()) {
      throw new OrdemServicoNaoEditavelException();
    }
    return ordem;
  }

  /** Recusa antes de gravar o que o banco recusaria na coluna gerada ou nos totais. */
  private void conferirLimite(Long ordemId, BigDecimal valor, int quantidade) {
    BigDecimal depois =
        itemServicoRepository
            .somarSubtotais(ordemId)
            .add(itemPecaRepository.somarSubtotais(ordemId))
            .add(valor.multiply(BigDecimal.valueOf(quantidade)));
    if (depois.compareTo(VALOR_MAXIMO) > 0) {
      throw new ValorOrdemAcimaDoLimiteException();
    }
  }

  private void recalcularAposRemocao(OrdemServico ordem) {
    if (recalcularTotais(ordem).signum() < 0) {
      throw new DescontoImpedeRemocaoException();
    }
  }

  /**
   * Grava os totais a partir dos subtotais do banco e devolve o total. Total negativo significa
   * desconto acima dos itens: quem chama lanca a excecao, e a transacao e desfeita.
   */
  private BigDecimal recalcularTotais(OrdemServico ordem) {
    BigDecimal servicos = itemServicoRepository.somarSubtotais(ordem.getId()).setScale(2);
    BigDecimal pecas = itemPecaRepository.somarSubtotais(ordem.getId()).setScale(2);
    BigDecimal total = servicos.add(pecas).subtract(ordem.getDesconto());
    ordem.setSubtotalServicos(servicos);
    ordem.setSubtotalPecas(pecas);
    ordem.setValorTotal(total);
    return total;
  }

  private static Long lerUsuarioId(String subject) {
    try {
      return Long.valueOf(subject);
    } catch (NumberFormatException ex) {
      throw new TokenInvalidoException();
    }
  }
}
