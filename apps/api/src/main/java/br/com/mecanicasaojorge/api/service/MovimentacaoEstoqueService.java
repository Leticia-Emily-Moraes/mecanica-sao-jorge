package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.MovimentacaoEstoqueRequest;
import br.com.mecanicasaojorge.api.dto.MovimentacaoEstoqueResponse;
import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.exception.CampoInvalidoException;
import br.com.mecanicasaojorge.api.exception.EstoqueInsuficienteException;
import br.com.mecanicasaojorge.api.exception.PecaNaoEncontradaException;
import br.com.mecanicasaojorge.api.exception.TokenInvalidoException;
import br.com.mecanicasaojorge.api.mapper.MovimentacaoEstoqueMapper;
import br.com.mecanicasaojorge.api.repository.MovimentacaoEstoqueRepository;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import br.com.mecanicasaojorge.api.repository.UsuarioRepository;
import java.time.Clock;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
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

  private static final Sort ORDEM_HISTORICO =
      Sort.by(Sort.Order.desc("dataMovimento"), Sort.Order.desc("id"));

  private static final String CAMPO_QUANTIDADE = "quantidade";
  static final String CHAVE_AJUSTE_IGUAL = "movimentacao.form.quantidade.ajusteIgual";
  static final String CHAVE_LIMITE = "movimentacao.form.quantidade.limite";

  private final MovimentacaoEstoqueRepository movimentacaoRepository;
  private final UsuarioRepository usuarioRepository;
  private final PecaRepository pecaRepository;
  private final MovimentacaoEstoqueMapper mapper;
  private final Clock clock;

  public MovimentacaoEstoqueService(
      MovimentacaoEstoqueRepository movimentacaoRepository,
      UsuarioRepository usuarioRepository,
      PecaRepository pecaRepository,
      MovimentacaoEstoqueMapper mapper,
      Clock clock) {
    this.movimentacaoRepository = movimentacaoRepository;
    this.usuarioRepository = usuarioRepository;
    this.pecaRepository = pecaRepository;
    this.mapper = mapper;
    this.clock = clock;
  }

  /**
   * Movimentacao manual (F16). Confere o sinal da quantidade por tipo antes de tomar o lock, trava
   * a peca (ADR-047), calcula o delta sobre o saldo lido sob lock e grava peca e movimentacao na
   * mesma transacao. O log leva so ids, tipo e delta; nunca o motivo nem dado do usuario.
   *
   * @param usuarioId {@code sub} do JWT, nunca do corpo
   * @throws CampoInvalidoException quantidade fora da faixa do tipo, ajuste igual ao saldo ou
   *     entrada que passaria do maior inteiro (400)
   * @throws PecaNaoEncontradaException quando nao existe peca com o id (404)
   * @throws EstoqueInsuficienteException quando a saida passa do saldo (400, campo quantidade)
   */
  @Transactional
  public MovimentacaoEstoqueResponse registrarManual(
      Long pecaId, MovimentacaoEstoqueRequest request, String usuarioId) {
    Long autor = lerUsuarioId(usuarioId);
    TipoMovimentacao tipo = request.tipo();
    int quantidade = request.quantidade();
    conferirFaixa(tipo, quantidade);
    Peca peca =
        pecaRepository
            .buscarParaAtualizar(pecaId)
            .orElseThrow(
                () -> {
                  LOG.info(
                      "estoque.movimentar.naoEncontrado pecaId={} usuarioId={}", pecaId, usuarioId);
                  return new PecaNaoEncontradaException();
                });
    int delta = calcularDelta(tipo, quantidade, peca.getQuantidadeEstoque());
    MovimentacaoEstoque salva = registrar(peca, tipo, delta, request.motivo(), autor);
    return mapper.toResponse(salva);
  }

  private static Long lerUsuarioId(String subject) {
    try {
      return Long.valueOf(subject);
    } catch (NumberFormatException ex) {
      throw new TokenInvalidoException();
    }
  }

  /**
   * Historico da peca, do mais recente para o mais antigo. Leitura sem lock (ADR-047, F5). Peca sem
   * movimentacao devolve pagina vazia; peca inexistente, 404.
   */
  @Transactional(readOnly = true)
  public PaginaResponse<MovimentacaoEstoqueResponse> listar(Long pecaId, int page, int size) {
    if (!pecaRepository.existsById(pecaId)) {
      throw new PecaNaoEncontradaException();
    }
    Page<MovimentacaoEstoque> resultado =
        Paginacao.paginar(
            page,
            size,
            ORDEM_HISTORICO,
            pageable -> movimentacaoRepository.findByPecaId(pecaId, pageable));
    return PaginaResponse.de(resultado.map(mapper::toResponse));
  }

  private static void conferirFaixa(TipoMovimentacao tipo, int quantidade) {
    int minimo = tipo == TipoMovimentacao.AJUSTE ? 0 : 1;
    if (quantidade < minimo) {
      throw new CampoInvalidoException(
          CAMPO_QUANTIDADE, MovimentacaoEstoqueRequest.QUANTIDADE_INVALIDA);
    }
  }

  private static int calcularDelta(TipoMovimentacao tipo, int quantidade, int saldo) {
    return switch (tipo) {
      case ENTRADA -> {
        if ((long) saldo + quantidade > Integer.MAX_VALUE) {
          throw new CampoInvalidoException(CAMPO_QUANTIDADE, CHAVE_LIMITE);
        }
        yield quantidade;
      }
      case SAIDA -> {
        if (quantidade > saldo) {
          throw new EstoqueInsuficienteException();
        }
        yield -quantidade;
      }
      case AJUSTE -> {
        if (quantidade == saldo) {
          throw new CampoInvalidoException(CAMPO_QUANTIDADE, CHAVE_AJUSTE_IGUAL);
        }
        yield quantidade - saldo;
      }
    };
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
    return registrar(peca, tipo, quantidade, motivo, usuarioId, null);
  }

  /** Como a anterior, ligando a movimentacao a uma OS (F19). */
  @Transactional(propagation = Propagation.REQUIRED)
  public MovimentacaoEstoque registrar(
      Peca peca,
      TipoMovimentacao tipo,
      int quantidade,
      String motivo,
      Long usuarioId,
      OrdemServico ordem) {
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
            .ordem(ordem)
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
