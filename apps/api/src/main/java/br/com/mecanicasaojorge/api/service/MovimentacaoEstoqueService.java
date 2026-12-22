package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.repository.MovimentacaoEstoqueRepository;
import br.com.mecanicasaojorge.api.repository.UsuarioRepository;
import java.time.Clock;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Unico ponto que monta movimentacao de estoque e altera o saldo da peca (ADR-050). A F14 usa para
 * a ENTRADA inicial; a F16 acrescenta lock e checagem de saldo. Entra na transacao de quem chama.
 */
@Service
public class MovimentacaoEstoqueService {

  private static final Logger LOG = LoggerFactory.getLogger(MovimentacaoEstoqueService.class);

  private final MovimentacaoEstoqueRepository movimentacaoRepository;
  private final UsuarioRepository usuarioRepository;
  private final Clock clock;

  public MovimentacaoEstoqueService(
      MovimentacaoEstoqueRepository movimentacaoRepository,
      UsuarioRepository usuarioRepository,
      Clock clock) {
    this.movimentacaoRepository = movimentacaoRepository;
    this.usuarioRepository = usuarioRepository;
    this.clock = clock;
  }

  /**
   * Grava a movimentacao e soma {@code quantidade} (com sinal) ao saldo da peca gerenciada.
   *
   * @param quantidade delta: ENTRADA maior que 0, SAIDA menor que 0, AJUSTE diferente de 0
   * @throws IllegalArgumentException quando o sinal nao combina com o tipo ou o motivo e vazio
   */
  @Transactional(propagation = Propagation.REQUIRED)
  public MovimentacaoEstoque registrar(
      Peca peca, TipoMovimentacao tipo, int quantidade, String motivo, Long usuarioId) {
    conferirSinal(tipo, quantidade);
    if (motivo == null || motivo.isBlank()) {
      throw new IllegalArgumentException("Motivo da movimentacao e obrigatorio");
    }
    int anterior = peca.getQuantidadeEstoque();
    int posterior = Math.addExact(anterior, quantidade);
    if (posterior < 0) {
      throw new IllegalStateException("Saldo da peca ficaria negativo");
    }
    peca.setQuantidadeEstoque(posterior);
    MovimentacaoEstoque movimentacao =
        MovimentacaoEstoque.builder()
            .peca(peca)
            .usuario(usuarioRepository.getReferenceById(usuarioId))
            .tipo(tipo)
            .quantidade(quantidade)
            .quantidadeAnterior(anterior)
            .quantidadePosterior(posterior)
            .dataMovimento(Instant.now(clock))
            .motivo(motivo)
            .build();
    MovimentacaoEstoque salva = movimentacaoRepository.save(movimentacao);
    LOG.info(
        "estoque.movimentar pecaId={} tipo={} quantidade={} usuarioId={}",
        peca.getId(),
        tipo,
        quantidade,
        usuarioId);
    return salva;
  }

  private static void conferirSinal(TipoMovimentacao tipo, int quantidade) {
    boolean valido =
        switch (tipo) {
          case ENTRADA -> quantidade > 0;
          case SAIDA -> quantidade < 0;
          case AJUSTE -> quantidade != 0;
        };
    if (!valido) {
      throw new IllegalArgumentException("Quantidade com sinal incompativel com o tipo " + tipo);
    }
  }
}
