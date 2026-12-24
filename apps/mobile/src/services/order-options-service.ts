import { listarClientes } from './clients-service';
import type { ClienteDaOs, VeiculoDaOs } from './orders-types';
import type { Pagina } from './pagination';
import { listarVeiculosDoCliente } from './vehicles-service';

/**
 * Opções dos seletores da criação de OS. Telefone e e-mail que `GET /clientes`
 * devolve são descartados aqui: o seletor só conhece o nome (LGPD, mínimo).
 */
export async function buscarClientesParaOs(
  busca: { readonly q: string; readonly page: number },
  token: string,
  signal: AbortSignal,
): Promise<Pagina<ClienteDaOs>> {
  const pagina = await listarClientes(busca, token, signal);
  return { ...pagina, itens: pagina.itens.map(({ id, nome }) => ({ id, nome })) };
}

/** Veículos do cliente escolhido, só com o que o seletor mostra. */
export async function listarVeiculosParaOs(
  clienteId: number,
  token: string,
  signal: AbortSignal,
): Promise<ReadonlyArray<VeiculoDaOs>> {
  const veiculos = await listarVeiculosDoCliente(clienteId, token, signal);
  return veiculos.map(({ id, placa, modelo }) => ({ id, placa, modelo }));
}
