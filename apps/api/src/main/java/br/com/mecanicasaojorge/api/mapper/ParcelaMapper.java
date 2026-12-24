package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.ParcelaResponse;
import br.com.mecanicasaojorge.api.entity.Parcela;
import java.util.List;
import org.mapstruct.Mapper;

/** Mapeia {@link Parcela} para a resposta da API (ADR-007). */
@Mapper(componentModel = "spring")
public interface ParcelaMapper {

  List<ParcelaResponse> toResponse(List<Parcela> parcelas);
}
