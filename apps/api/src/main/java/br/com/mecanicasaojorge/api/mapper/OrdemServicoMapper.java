package br.com.mecanicasaojorge.api.mapper;

import br.com.mecanicasaojorge.api.dto.ClienteResumo;
import br.com.mecanicasaojorge.api.dto.ItemPecaResponse;
import br.com.mecanicasaojorge.api.dto.ItemServicoResponse;
import br.com.mecanicasaojorge.api.dto.OrdemServicoCreateRequest;
import br.com.mecanicasaojorge.api.dto.OrdemServicoDetalheResponse;
import br.com.mecanicasaojorge.api.dto.OrdemServicoListResponse;
import br.com.mecanicasaojorge.api.dto.OrdemServicoResponse;
import br.com.mecanicasaojorge.api.dto.VeiculoOsDetalhe;
import br.com.mecanicasaojorge.api.dto.VeiculoResumo;
import br.com.mecanicasaojorge.api.entity.Cliente;
import br.com.mecanicasaojorge.api.entity.OrdemServico;
import br.com.mecanicasaojorge.api.entity.OrdemServicoPeca;
import br.com.mecanicasaojorge.api.entity.OrdemServicoServico;
import br.com.mecanicasaojorge.api.entity.Veiculo;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

/** Mapeia {@link OrdemServico} e seus itens para os DTOs (ADR-007, ADR-037, ADR-039, ADR-059). */
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface OrdemServicoMapper {

  @Mapping(source = "dataPrevisaoEntrega", target = "previsaoEntrega")
  OrdemServicoListResponse toListResponse(OrdemServico ordem);

  @Mapping(source = "dataPrevisaoEntrega", target = "previsaoEntrega")
  OrdemServicoResponse toResponse(OrdemServico ordem);

  /** Status, data de abertura e valores sao do servidor: nunca saem da entrada. */
  @Mapping(source = "cliente", target = "cliente")
  @Mapping(source = "veiculo", target = "veiculo")
  @Mapping(source = "request.descricaoProblema", target = "descricaoProblema")
  @Mapping(source = "request.previsaoEntrega", target = "dataPrevisaoEntrega")
  @Mapping(target = "id", ignore = true)
  @Mapping(target = "status", ignore = true)
  @Mapping(target = "dataAbertura", ignore = true)
  @Mapping(target = "subtotalServicos", ignore = true)
  @Mapping(target = "subtotalPecas", ignore = true)
  @Mapping(target = "desconto", ignore = true)
  @Mapping(target = "valorTotal", ignore = true)
  OrdemServico toEntity(OrdemServicoCreateRequest request, Cliente cliente, Veiculo veiculo);

  @Mapping(source = "ordem.id", target = "id")
  @Mapping(source = "ordem.status", target = "status")
  @Mapping(source = "ordem.dataAbertura", target = "dataAbertura")
  @Mapping(source = "ordem.dataPrevisaoEntrega", target = "previsaoEntrega")
  @Mapping(source = "ordem.descricaoProblema", target = "descricaoProblema")
  @Mapping(source = "ordem.cliente", target = "cliente")
  @Mapping(source = "ordem.veiculo", target = "veiculo")
  @Mapping(source = "ordem.subtotalServicos", target = "subtotalServicos")
  @Mapping(source = "ordem.subtotalPecas", target = "subtotalPecas")
  @Mapping(source = "ordem.desconto", target = "desconto")
  @Mapping(source = "ordem.valorTotal", target = "valorTotal")
  OrdemServicoDetalheResponse toDetalhe(
      OrdemServico ordem,
      List<OrdemServicoServico> itensServico,
      List<OrdemServicoPeca> itensPecas);

  @Mapping(source = "servico.id", target = "servicoId")
  @Mapping(source = "servico.nome", target = "nome")
  ItemServicoResponse toItemServico(OrdemServicoServico item);

  @Mapping(source = "peca.id", target = "pecaId")
  @Mapping(source = "peca.nome", target = "nome")
  @Mapping(source = "peca.codigo", target = "codigo")
  ItemPecaResponse toItemPeca(OrdemServicoPeca item);

  VeiculoOsDetalhe toVeiculoDetalhe(Veiculo veiculo);

  ClienteResumo toClienteResumo(Cliente cliente);

  VeiculoResumo toVeiculoResumo(Veiculo veiculo);

  /** {@code TIMESTAMP} da entidade vira instante em UTC na API (ADR-039, regra 3). */
  default Instant toInstant(OffsetDateTime data) {
    return data == null ? null : data.toInstant();
  }
}
