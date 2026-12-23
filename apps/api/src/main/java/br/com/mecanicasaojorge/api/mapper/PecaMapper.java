package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.PecaAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.PecaListResponse;
import br.com.mecanicasaojorge.api.dto.PecaRequest;
import br.com.mecanicasaojorge.api.dto.PecaResponse;
import br.com.mecanicasaojorge.api.entity.Peca;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

/** Mapeia {@link Peca} de e para os DTOs do catalogo (ADR-007, ADR-034). */
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface PecaMapper {

  /** {@code estoqueBaixo} chega ja calculado pelo service (ADR-035). */
  PecaListResponse toListResponse(Peca peca, boolean estoqueBaixo);

  /** {@code estoqueBaixo} chega ja calculado pelo service (ADR-035). */
  PecaResponse toResponse(Peca peca, boolean estoqueBaixo);

  /**
   * A peca nasce ativa, sem id e com saldo 0: o saldo inicial entra pela movimentacao de ENTRADA
   * (ADR-050), nunca direto da entrada.
   */
  @Mapping(target = "id", ignore = true)
  @Mapping(target = "ativo", constant = "true")
  @Mapping(target = "quantidadeEstoque", constant = "0")
  Peca toEntity(PecaRequest request);

  /** Copia so os quatro campos editaveis; id, codigo, saldo e ativo nunca mudam (F15). */
  @Mapping(target = "id", ignore = true)
  @Mapping(target = "codigo", ignore = true)
  @Mapping(target = "quantidadeEstoque", ignore = true)
  @Mapping(target = "ativo", ignore = true)
  void atualizar(PecaAtualizarRequest request, @MappingTarget Peca peca);
}
