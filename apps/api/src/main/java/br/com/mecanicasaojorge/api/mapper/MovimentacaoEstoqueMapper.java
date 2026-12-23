package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.MovimentacaoEstoqueResponse;
import br.com.mecanicasaojorge.api.dto.UsuarioMovimentacaoResponse;
import br.com.mecanicasaojorge.api.entity.MovimentacaoEstoque;
import br.com.mecanicasaojorge.api.entity.Usuario;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

/** Mapeia {@link MovimentacaoEstoque} para o historico publico, sem email do usuario (F16). */
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface MovimentacaoEstoqueMapper {

  @Mapping(target = "criadoEm", source = "dataMovimento")
  MovimentacaoEstoqueResponse toResponse(MovimentacaoEstoque movimentacao);

  UsuarioMovimentacaoResponse toUsuario(Usuario usuario);
}
