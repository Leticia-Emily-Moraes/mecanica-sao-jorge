package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.FinanceiroDetalheResponse;
import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.exception.LancamentoNaoEncontradoException;
import br.com.mecanicasaojorge.api.mapper.FinanceiroMapper;
import br.com.mecanicasaojorge.api.repository.FinanceiroRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Regra dos lancamentos e unico ponto de escrita em {@code financeiro} (ADR-064). */
@Service
public class FinanceiroService {

  private static final Logger LOG = LoggerFactory.getLogger(FinanceiroService.class);

  private final FinanceiroRepository financeiroRepository;
  private final FinanceiroMapper financeiroMapper;

  public FinanceiroService(
      FinanceiroRepository financeiroRepository, FinanceiroMapper financeiroMapper) {
    this.financeiroRepository = financeiroRepository;
    this.financeiroMapper = financeiroMapper;
  }

  /** Detalhe com a origem. O log leva so o id e o status, nunca descricao nem valor. */
  @Transactional(readOnly = true)
  public FinanceiroDetalheResponse detalhar(Long id) {
    Financeiro lancamento =
        financeiroRepository
            .buscarComOrigem(id)
            .orElseThrow(
                () -> {
                  LOG.info("financeiro.detalhar lancamentoId={} status=404", id);
                  return new LancamentoNaoEncontradoException();
                });
    FinanceiroDetalheResponse resposta =
        financeiroMapper.toDetalhe(lancamento, origemDe(lancamento.getPagamento()));
    LOG.info("financeiro.detalhar lancamentoId={} status=200", id);
    return resposta;
  }

  /**
   * Lancamento {@code ENTRADA} de um pagamento, com o mesmo valor e a mesma data. {@code
   * MANDATORY}: fora de uma transacao falha em vez de gravar sozinho.
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public Financeiro registrarEntrada(Pagamento pagamento) {
    return financeiroRepository.save(
        Financeiro.builder()
            .tipo(TipoLancamento.ENTRADA)
            .valor(pagamento.getValor())
            .dataMovimento(pagamento.getData())
            .ordem(pagamento.getParcela().getOrdem())
            .pagamento(pagamento)
            .build());
  }

  /** Origem pelo caminho Pagamento, Parcela, OrdemServico; lancamento manual nao tem. */
  private static FinanceiroDetalheResponse.Origem origemDe(Pagamento pagamento) {
    if (pagamento == null) {
      return null;
    }
    return new FinanceiroDetalheResponse.Origem(
        pagamento.getId(), pagamento.getParcela().getOrdem().getId());
  }
}
