import { t, type ChaveTexto } from '@/i18n/strings';

export interface TempoNaVaga {
  /** Texto do cartão ("há 2 h"). */
  readonly visual: string;
  /** Texto do leitor de tela, sem abreviação ("há 2 horas"). */
  readonly falado: string;
  readonly informado: boolean;
}

/** ISO 8601 com fuso obrigatório; a API manda até microssegundos. */
const ISO_COM_FUSO = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})$/;

const MINUTO = 60_000;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;

/** Instante em milissegundos, ou `null` se o texto não for uma data com fuso. */
function lerInstante(texto: string | null): number | null {
  const partes = texto === null ? null : ISO_COM_FUSO.exec(texto);
  if (partes === null) {
    return null;
  }
  const [, base, fracao = '', fuso] = partes;
  // Só 3 casas: o `Date` do motor não garante a leitura de microssegundos.
  const instante = Date.parse(`${base}.${fracao.padEnd(3, '0').slice(0, 3)}${fuso}`);
  return Number.isNaN(instante) ? null : instante;
}

function montar(visual: ChaveTexto, falado: ChaveTexto, n?: number): TempoNaVaga {
  const parametros = n === undefined ? undefined : { n };
  return { visual: t(visual, parametros), falado: t(falado, parametros), informado: true };
}

/**
 * Tempo na vaga, sempre arredondado para baixo. Data no futuro (relógio do
 * aparelho atrasado) vale como "menos de 1 min", nunca como tempo negativo.
 */
export function formatarTempoNaVaga(ocupadaDesde: string | null, agora: Date): TempoNaVaga {
  const inicio = lerInstante(ocupadaDesde);
  if (inicio === null) {
    return {
      visual: t('inicio.garagem.tempo.ausente'),
      falado: t('inicio.garagem.tempo.falado.ausente'),
      informado: false,
    };
  }
  const decorrido = agora.getTime() - inicio;
  if (decorrido < MINUTO) {
    return montar('inicio.garagem.tempo.menosDeUm', 'inicio.garagem.tempo.falado.menosDeUm');
  }
  if (decorrido < HORA) {
    const n = Math.floor(decorrido / MINUTO);
    return montar(
      'inicio.garagem.tempo.minutos',
      n === 1 ? 'inicio.garagem.tempo.falado.minuto' : 'inicio.garagem.tempo.falado.minutos',
      n,
    );
  }
  if (decorrido < DIA) {
    const n = Math.floor(decorrido / HORA);
    return montar(
      'inicio.garagem.tempo.horas',
      n === 1 ? 'inicio.garagem.tempo.falado.hora' : 'inicio.garagem.tempo.falado.horas',
      n,
    );
  }
  const n = Math.floor(decorrido / DIA);
  return n === 1
    ? montar('inicio.garagem.tempo.dia', 'inicio.garagem.tempo.falado.dia', n)
    : montar('inicio.garagem.tempo.dias', 'inicio.garagem.tempo.falado.dias', n);
}
