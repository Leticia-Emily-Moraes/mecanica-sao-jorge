package br.com.mecanicasaojorge.api.service;

import br.com.mecanicasaojorge.api.dto.PaginaResponse;
import br.com.mecanicasaojorge.api.dto.ServicoAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.ServicoListResponse;
import br.com.mecanicasaojorge.api.dto.ServicoRequest;
import br.com.mecanicasaojorge.api.dto.ServicoResponse;
import br.com.mecanicasaojorge.api.entity.Servico;
import br.com.mecanicasaojorge.api.exception.ServicoNaoEncontradoException;
import br.com.mecanicasaojorge.api.exception.ServicoNomeDuplicadoException;
import br.com.mecanicasaojorge.api.mapper.ServicoMapper;
import br.com.mecanicasaojorge.api.repository.ServicoRepository;
import java.util.Locale;
import java.util.function.Supplier;
import org.hibernate.exception.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Regras de negocio do catalogo de servicos: lista com busca (F05a) e criacao (F11). */
@Service
public class ServicoService {

  private static final Logger LOG = LoggerFactory.getLogger(ServicoService.class);

  private static final String INDICE_NOME = "uk_servicos_nome";

  private static final Sort ORDEM_PADRAO = Sort.by(Sort.Order.asc("nome"), Sort.Order.asc("id"));

  private final ServicoRepository servicoRepository;
  private final ServicoMapper servicoMapper;

  public ServicoService(ServicoRepository servicoRepository, ServicoMapper servicoMapper) {
    this.servicoRepository = servicoRepository;
    this.servicoMapper = servicoMapper;
  }

  /**
   * Lista servicos ordenados por nome e id, com busca opcional por trecho de nome. Os limites de
   * {@code page} e {@code size} sao validados no controller. O termo buscado nunca vai para o log.
   *
   * @param q termo bruto; ausente, vazio ou em branco lista sem filtro
   * @param ativo {@code true} so ativos, {@code false} so inativos, {@code null} todos
   * @param usuarioId identificador de quem listou, so para rastreio no log
   */
  @Transactional(readOnly = true)
  public PaginaResponse<ServicoListResponse> listar(
      String q, Boolean ativo, int page, int size, String usuarioId) {
    TermoBusca termo = TermoBusca.de(q);
    Page<Servico> resultado =
        Paginacao.paginar(
            page,
            size,
            ORDEM_PADRAO,
            pageable -> servicoRepository.buscar(termo.padraoTexto(), ativo, pageable));

    LOG.info(
        "servicos.listar qLen={} ativo={} page={} size={} total={} usuarioId={}",
        termo.tamanho(),
        ativo,
        page,
        size,
        resultado.getTotalElements(),
        usuarioId);
    return PaginaResponse.de(resultado.map(servicoMapper::toListResponse));
  }

  /**
   * Cria um servico ativo (F11, ADR-048). O nome ja chega aparado do DTO. A consulta previa so
   * antecipa o caso comum; quem garante a unicidade, inclusive na criacao simultanea, e o indice
   * {@code uk_servicos_nome}. O log leva so o id do servico e, no conflito, o nome do campo.
   *
   * @throws ServicoNomeDuplicadoException quando ja existe servico, ativo ou inativo, equivalente
   */
  @Transactional
  public ServicoResponse criar(ServicoRequest request, String usuarioId) {
    if (servicoRepository.existsByNome(request.nome())) {
      throw conflitoNaCriacao(usuarioId);
    }
    Servico salvo = gravar(servicoMapper.toEntity(request), () -> conflitoNaCriacao(usuarioId));
    LOG.info("servicos.criar servicoId={} usuarioId={}", salvo.getId(), usuarioId);
    return servicoMapper.toResponse(salvo);
  }

  /**
   * Edita um servico (F12), inclusive ativar e inativar. Inativar nao apaga a linha: OS antigas
   * guardam o valor congelado nas juncoes. A unicidade do nome ignora o proprio servico; a disputa
   * simultanea cai no indice {@code uk_servicos_nome}.
   *
   * @throws ServicoNaoEncontradoException quando nao existe servico com o id (404)
   * @throws ServicoNomeDuplicadoException quando outro servico ja tem nome equivalente (409)
   */
  @Transactional
  public ServicoResponse atualizar(Long id, ServicoAtualizarRequest request, String usuarioId) {
    Servico servico =
        servicoRepository
            .findById(id)
            .orElseThrow(
                () -> {
                  LOG.info(
                      "servicos.editar.naoEncontrado servicoId={} usuarioId={}", id, usuarioId);
                  return new ServicoNaoEncontradoException();
                });
    if (servicoRepository.existsByNomeAndIdNot(request.nome(), id)) {
      throw conflitoNaEdicao(id, usuarioId);
    }
    servicoMapper.atualizar(request, servico);
    Servico salvo = gravar(servico, () -> conflitoNaEdicao(id, usuarioId));
    LOG.info(
        "servicos.editar servicoId={} ativo={} usuarioId={}",
        salvo.getId(),
        salvo.isAtivo(),
        usuarioId);
    return servicoMapper.toResponse(salvo);
  }

  /**
   * Unico ponto de gravacao (ADR-048, regra 5). O flush forca o erro do indice a estourar aqui
   * dentro; a causa nunca e propagada, porque o MySQL escreve o valor na mensagem.
   */
  private Servico gravar(Servico servico, Supplier<ServicoNomeDuplicadoException> conflito) {
    try {
      return servicoRepository.saveAndFlush(servico);
    } catch (DataIntegrityViolationException ex) {
      if (nomeDoIndiceViolado(ex).endsWith(INDICE_NOME)) {
        throw conflito.get();
      }
      throw ex;
    }
  }

  private static ServicoNomeDuplicadoException conflitoNaCriacao(String usuarioId) {
    LOG.info(
        "servicos.criar.conflito campo={} usuarioId={}",
        ServicoNomeDuplicadoException.CAMPO,
        usuarioId);
    return new ServicoNomeDuplicadoException();
  }

  private static ServicoNomeDuplicadoException conflitoNaEdicao(Long id, String usuarioId) {
    LOG.info(
        "servicos.editar.conflito servicoId={} campo={} usuarioId={}",
        id,
        ServicoNomeDuplicadoException.CAMPO,
        usuarioId);
    return new ServicoNomeDuplicadoException();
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
}
