package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.PecaAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.PecaListResponse;
import br.com.mecanicasaojorge.api.dto.PecaRequest;
import br.com.mecanicasaojorge.api.dto.PecaResponse;
import br.com.mecanicasaojorge.api.entity.Peca;
import br.com.mecanicasaojorge.api.entity.TipoMovimentacao;
import br.com.mecanicasaojorge.api.exception.PecaCodigoDuplicadoException;
import br.com.mecanicasaojorge.api.exception.PecaNaoEncontradaException;
import br.com.mecanicasaojorge.api.mapper.PecaMapper;
import br.com.mecanicasaojorge.api.repository.PecaRepository;
import java.util.Locale;
import org.hibernate.exception.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Regras de negocio do catalogo de pecas: lista com busca e alerta de estoque (F17). */
@Service
public class PecaService {

  private static final Logger LOG = LoggerFactory.getLogger(PecaService.class);

  private static final Sort ORDEM_PADRAO = Sort.by(Sort.Order.asc("nome"), Sort.Order.asc("id"));

  static final String MOTIVO_ESTOQUE_INICIAL = "Estoque inicial";

  private static final String INDICE_CODIGO = "uq_pecas_codigo";

  private final PecaRepository pecaRepository;
  private final PecaMapper pecaMapper;
  private final MovimentacaoEstoqueService movimentacaoEstoqueService;

  public PecaService(
      PecaRepository pecaRepository,
      PecaMapper pecaMapper,
      MovimentacaoEstoqueService movimentacaoEstoqueService) {
    this.pecaRepository = pecaRepository;
    this.pecaMapper = pecaMapper;
    this.movimentacaoEstoqueService = movimentacaoEstoqueService;
  }

  /**
   * Lista pecas ordenadas por nome e id, com busca opcional por trecho de nome ou codigo. Os
   * limites de {@code page} e {@code size} sao validados no controller. O termo nunca vai para o
   * log.
   *
   * @param q termo bruto; ausente, vazio ou em branco lista sem filtro
   * @param usuarioId identificador de quem listou, so para rastreio no log
   */
  @Transactional(readOnly = true)
  public PaginaResponse<PecaListResponse> listar(String q, int page, int size, String usuarioId) {
    TermoBusca termo = TermoBusca.de(q);
    Page<Peca> resultado =
        Paginacao.paginar(
            page,
            size,
            ORDEM_PADRAO,
            pageable -> pecaRepository.buscar(termo.padraoTexto(), pageable));

    LOG.info(
        "pecas.listar qLen={} page={} size={} total={} usuarioId={}",
        termo.tamanho(),
        page,
        size,
        resultado.getTotalElements(),
        usuarioId);
    return PaginaResponse.de(resultado.map(this::paraResposta));
  }

  /**
   * Cria a peca ativa com saldo 0 e, se a quantidade inicial for maior que zero, grava a ENTRADA
   * "Estoque inicial" na mesma transacao (ADR-050). Nao captura excecao do registro: qualquer falha
   * desfaz peca e movimentacao. A unicidade do codigo e garantida por {@code uq_pecas_codigo}; a
   * consulta previa so antecipa o caso comum (ADR-049). O log nunca leva nome nem codigo.
   *
   * @param usuarioId {@code sub} do JWT, nunca do corpo
   * @throws PecaCodigoDuplicadoException quando ja existe peca, ativa ou inativa, equivalente
   */
  @Transactional
  public PecaResponse criar(PecaRequest request, String usuarioId) {
    if (pecaRepository.existsByCodigo(request.codigo())) {
      throw conflito(usuarioId);
    }
    Peca peca = gravar(pecaMapper.toEntity(request), usuarioId);
    int quantidadeInicial = request.quantidadeInicial();
    if (quantidadeInicial > 0) {
      movimentacaoEstoqueService.registrar(
          peca,
          TipoMovimentacao.ENTRADA,
          quantidadeInicial,
          MOTIVO_ESTOQUE_INICIAL,
          Long.valueOf(usuarioId));
    }
    LOG.info(
        "pecas.criar pecaId={} usuarioId={} quantidadeInicial={}",
        peca.getId(),
        usuarioId,
        quantidadeInicial);
    return pecaMapper.toResponse(
        peca, EstoqueMinimo.atingido(peca.getQuantidadeEstoque(), peca.getEstoqueMinimo()));
  }

  /**
   * Edita nome, custo, preco de venda e estoque minimo (F15). Nunca toca em codigo nem em saldo: o
   * saldo so muda por movimentacao. Os itens de OS ja criados guardam o valor cobrado na venda,
   * entao alterar o preco do catalogo nao os afeta. Em edicao simultanea vale a ultima gravacao. O
   * log leva so o id da peca e o usuario.
   *
   * @param usuarioId {@code sub} do JWT
   * @throws PecaNaoEncontradaException quando nao existe peca com o id (404)
   */
  @Transactional
  public PecaResponse atualizar(Long id, PecaAtualizarRequest request, String usuarioId) {
    Peca peca =
        pecaRepository
            .findById(id)
            .orElseThrow(
                () -> {
                  LOG.info("pecas.editar.naoEncontrado pecaId={} usuarioId={}", id, usuarioId);
                  return new PecaNaoEncontradaException();
                });
    pecaMapper.atualizar(request, peca);
    Peca salva = pecaRepository.saveAndFlush(peca);
    LOG.info("pecas.editar pecaId={} usuarioId={}", salva.getId(), usuarioId);
    return pecaMapper.toResponse(
        salva, EstoqueMinimo.atingido(salva.getQuantidadeEstoque(), salva.getEstoqueMinimo()));
  }

  /**
   * Unico ponto de gravacao da peca (ADR-049, regra 6). O flush forca o erro do indice a estourar
   * aqui dentro; a causa nunca e propagada, porque o MySQL escreve o valor na mensagem.
   */
  private Peca gravar(Peca peca, String usuarioId) {
    try {
      return pecaRepository.saveAndFlush(peca);
    } catch (DataIntegrityViolationException ex) {
      if (nomeDoIndiceViolado(ex).endsWith(INDICE_CODIGO)) {
        throw conflito(usuarioId);
      }
      throw ex;
    }
  }

  private static PecaCodigoDuplicadoException conflito(String usuarioId) {
    String campo = PecaCodigoDuplicadoException.CAMPO;
    LOG.info("pecas.criar.conflito campo={} usuarioId={}", campo, usuarioId);
    return new PecaCodigoDuplicadoException();
  }

  /** Nome da restricao violada em minusculas, ou vazio quando a causa nao e uma restricao. */
  private static String nomeDoIndiceViolado(Throwable erro) {
    for (Throwable atual = erro; atual != null; atual = atual.getCause()) {
      if (atual instanceof ConstraintViolationException violacao) {
        String nome = violacao.getConstraintName();
        return nome == null ? "" : nome.toLowerCase(Locale.ROOT);
      }
    }
    return "";
  }

  private PecaListResponse paraResposta(Peca peca) {
    return pecaMapper.toListResponse(
        peca, EstoqueMinimo.atingido(peca.getQuantidadeEstoque(), peca.getEstoqueMinimo()));
  }
}
