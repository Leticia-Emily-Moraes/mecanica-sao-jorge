package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.FinanceiroDetalheResponse;
import br.com.mecanicasaojorge.api.dto.FinanceiroResponse;
import br.com.mecanicasaojorge.api.dto.ParcelaOrigemResponse;
import br.com.mecanicasaojorge.api.entity.Financeiro;
import br.com.mecanicasaojorge.api.repository.LancamentoComOrigem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface FinanceiroMapper {

  @Mapping(target = "id", source = "lancamento.id")
  @Mapping(target = "tipo", source = "lancamento.tipo")
  @Mapping(target = "valor", source = "lancamento.valor")
  @Mapping(target = "descricao", source = "lancamento.descricao")
  @Mapping(target = "data", source = "lancamento.dataMovimento")
  @Mapping(target = "origem", source = "origem")
  FinanceiroDetalheResponse toDetalhe(
      Financeiro lancamento, FinanceiroDetalheResponse.Origem origem);

  @Mapping(target = "parcela", expression = "java(parcelaDe(lancamento))")
  FinanceiroResponse toResponse(LancamentoComOrigem lancamento);

  default ParcelaOrigemResponse parcelaDe(LancamentoComOrigem lancamento) {
    if (lancamento.parcelaNumero() == null) {
      return null;
    }
    return new ParcelaOrigemResponse(lancamento.parcelaNumero(), lancamento.parcelaTotal());
  }
}
