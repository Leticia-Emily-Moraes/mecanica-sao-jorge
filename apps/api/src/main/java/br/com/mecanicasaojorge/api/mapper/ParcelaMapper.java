package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.ParcelaListResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaResponse;
import br.com.mecanicasaojorge.api.entity.Parcela;
import br.com.mecanicasaojorge.api.entity.StatusParcela;
import br.com.mecanicasaojorge.api.repository.ParcelaSaldo;
import java.math.BigDecimal;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/** Mapeia parcelas para as respostas da API (ADR-007). */
@Mapper(componentModel = "spring")
public interface ParcelaMapper {

  List<ParcelaResponse> toResponse(List<Parcela> parcelas);

  /** Os valores ja chegam calculados pelo service, com escala 2. */
  @Mapping(target = "valorPrevisto", source = "valorPrevisto")
  @Mapping(target = "valorPago", source = "valorPago")
  ParcelaListResponse toListResponse(
      ParcelaSaldo parcela,
      BigDecimal valorPrevisto,
      BigDecimal valorPago,
      BigDecimal saldo,
      StatusParcela status);
}
