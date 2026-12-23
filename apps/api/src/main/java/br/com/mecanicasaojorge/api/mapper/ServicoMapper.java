package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.ServicoAtualizarRequest;
import br.com.mecanicasaojorge.api.dto.ServicoListResponse;
import br.com.mecanicasaojorge.api.dto.ServicoRequest;
import br.com.mecanicasaojorge.api.dto.ServicoResponse;
import br.com.mecanicasaojorge.api.entity.Servico;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

/** Mapeia {@link Servico} de e para os DTOs do catalogo (ADR-007). */
@Mapper(componentModel = "spring")
public interface ServicoMapper {

  ServicoListResponse toListResponse(Servico servico);

  ServicoResponse toResponse(Servico servico);

  /** O servico nasce ativo e sem id: nada disso vem do corpo (F11, premissa 5). */
  @Mapping(target = "id", ignore = true)
  @Mapping(target = "ativo", constant = "true")
  Servico toEntity(ServicoRequest request);

  /** Copia os quatro campos editaveis; o id nunca muda. */
  @Mapping(target = "id", ignore = true)
  void atualizar(ServicoAtualizarRequest request, @MappingTarget Servico servico);
}
