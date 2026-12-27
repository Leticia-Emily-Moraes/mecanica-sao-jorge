package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.VagaResponse;
import br.com.mecanicasaojorge.api.dto.VeiculoVagaResponse;
import br.com.mecanicasaojorge.api.entity.Vaga;
import br.com.mecanicasaojorge.api.entity.Veiculo;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface VagaMapper {

  @Mapping(target = "ocupadaDesde", source = "ocupadaEm")
  VagaResponse toResponse(Vaga vaga);

  VeiculoVagaResponse toVeiculo(Veiculo veiculo);
}
