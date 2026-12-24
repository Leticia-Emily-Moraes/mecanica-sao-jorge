package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.TipoLancamento;
import br.com.mecanicasaojorge.api.repository.FinanceiroRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Unico ponto de escrita em {@code financeiro} (ADR-064). */
@Service
public class FinanceiroService {

  private final FinanceiroRepository financeiroRepository;

  public FinanceiroService(FinanceiroRepository financeiroRepository) {
    this.financeiroRepository = financeiroRepository;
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
}
