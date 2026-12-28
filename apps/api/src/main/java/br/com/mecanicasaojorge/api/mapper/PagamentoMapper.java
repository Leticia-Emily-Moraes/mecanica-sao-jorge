package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.PagamentoCreateRequest;
import br.com.mecanicasaojorge.api.dto.PagamentoResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaEstadoResponse;
import br.com.mecanicasaojorge.api.entity.Pagamento;
import br.com.mecanicasaojorge.api.entity.Parcela;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/** Mapeia o pagamento entre a API e a entidade (ADR-007). */
@Mapper(componentModel = "spring")
public interface PagamentoMapper {

  /** Valor (escala 2) e data (ausente ja trocada por hoje) chegam prontos do service. */
  @Mapping(target = "id", ignore = true)
  @Mapping(target = "parcela", source = "parcela")
  @Mapping(target = "valor", source = "valor")
  @Mapping(target = "formaPagamento", source = "request.formaPagamento")
  @Mapping(target = "data", source = "data")
  @Mapping(target = "chaveIdempotencia", ignore = true)
  @Mapping(target = "hashConteudo", ignore = true)
  @Mapping(target = "statusResposta", ignore = true)
  Pagamento toEntity(
      PagamentoCreateRequest request, Parcela parcela, BigDecimal valor, LocalDate data);

  @Mapping(target = "id", source = "pagamento.id")
  @Mapping(target = "valor", source = "pagamento.valor")
  @Mapping(target = "formaPagamento", source = "pagamento.formaPagamento")
  @Mapping(target = "data", source = "pagamento.data")
  @Mapping(target = "lancamentoId", source = "lancamentoId")
  @Mapping(target = "parcela", source = "parcela")
  PagamentoResponse toResponse(
      Pagamento pagamento, Long lancamentoId, ParcelaEstadoResponse parcela);
}
