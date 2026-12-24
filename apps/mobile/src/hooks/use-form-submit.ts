import { useCallback, useRef, useState } from 'react';

import {
  ErroDeValidacaoError,
  RecursoNaoEncontradoError,
  RegraDeNegocioError,
  RequisicaoCanceladaError,
} from '@/services/api-errors';

import { useAuthenticatedRequest } from './use-authenticated-request';

export type EstadoDeEnvio =
  | 'idle'
  | 'enviando'
  | 'erroConexao'
  | 'erroValidacao'
  | 'erroRegra'
  | 'naoEncontrado'
  | 'salvo';

export interface FormSubmitOptions<Valores, Salvo> {
  readonly iniciais: Valores;
  /** Validação local: chave i18n por campo; vazio libera o envio. */
  readonly validar: (valores: Valores) => Readonly<Record<string, string | undefined>>;
  readonly salvar: (valores: Valores, token: string, signal: AbortSignal) => Promise<Salvo>;
}

export interface FormSubmit<Valores, Salvo> {
  readonly valores: Valores;
  readonly alterar: <Campo extends keyof Valores>(campo: Campo, valor: Valores[Campo]) => void;
  readonly estadoEnvio: EstadoDeEnvio;
  readonly errosDeCampo: Readonly<Partial<Record<keyof Valores, string>>>;
  /** Recusa da API que não aponta um campo do formulário. */
  readonly recusaGeral: boolean;
  /** Mensagem do contrato no 404 e no 422; `null` nos demais estados. */
  readonly mensagemDaApi: string | null;
  /** Sobe a cada envio recusado; a tela usa para focar o primeiro campo inválido. */
  readonly recusas: number;
  readonly temAlteracao: boolean;
  readonly salvo: Salvo | null;
  /** `alteracoes` vale só para este envio (ex.: `{ ativo: false }` após confirmar). */
  readonly enviar: (alteracoes?: Partial<Valores>) => Promise<void>;
}

/**
 * Envio de formulário: um pedido por vez, sem reenvio automático, e os valores
 * digitados nunca mudam em erro. O 409 sem erro de campo é gravação simultânea
 * e aparece como falha que se pode tentar de novo.
 */
export function useFormSubmit<Valores extends object, Salvo>(
  opcoes: FormSubmitOptions<Valores, Salvo>,
): FormSubmit<Valores, Salvo> {
  const { executar } = useAuthenticatedRequest();
  const [iniciais] = useState<Valores>(opcoes.iniciais);
  const [valores, setValores] = useState<Valores>(iniciais);
  const [estadoEnvio, setEstadoEnvio] = useState<EstadoDeEnvio>('idle');
  const [errosDeCampo, setErrosDeCampo] = useState<Partial<Record<keyof Valores, string>>>({});
  const [recusaGeral, setRecusaGeral] = useState(false);
  const [recusas, setRecusas] = useState(0);
  const [mensagemDaApi, setMensagemDaApi] = useState<string | null>(null);
  const [salvo, setSalvo] = useState<Salvo | null>(null);
  const ocupadoRef = useRef(false);
  const opcoesRef = useRef(opcoes);
  opcoesRef.current = opcoes;

  const alterar = useCallback(
    <Campo extends keyof Valores>(campo: Campo, valor: Valores[Campo]): void => {
      setValores((atuais) => ({ ...atuais, [campo]: valor }));
      setErrosDeCampo((atuais) => ({ ...atuais, [campo]: undefined }));
    },
    [],
  );

  const recusar = useCallback(
    (erros: Partial<Record<keyof Valores, string>>, geral: boolean): void => {
      setErrosDeCampo(erros);
      setRecusaGeral(geral);
      setRecusas((total) => total + 1);
      setEstadoEnvio('erroValidacao');
    },
    [],
  );

  const enviar = useCallback(
    async (alteracoes?: Partial<Valores>): Promise<void> => {
      if (ocupadoRef.current) {
        return;
      }
      const enviados: Valores = { ...valores, ...alteracoes };
      const locais = opcoesRef.current.validar(enviados);
      if (Object.keys(locais).length > 0) {
        recusar(locais as Partial<Record<keyof Valores, string>>, false);
        return;
      }

      ocupadoRef.current = true;
      setErrosDeCampo({});
      setRecusaGeral(false);
      setMensagemDaApi(null);
      setEstadoEnvio('enviando');
      const resultado = await executar(
        (token, signal) => opcoesRef.current.salvar(enviados, token, signal),
        'envio',
      );

      if (resultado.ok) {
        // Continua ocupado: depois de salvo, este formulário não envia de novo.
        setSalvo(resultado.valor);
        setEstadoEnvio('salvo');
        return;
      }
      ocupadoRef.current = false;
      const { erro } = resultado;
      if (erro instanceof RequisicaoCanceladaError) {
        setEstadoEnvio('idle');
        return;
      }
      if (erro instanceof RecursoNaoEncontradoError) {
        setMensagemDaApi(erro.mensagemDaApi);
        setEstadoEnvio('naoEncontrado');
        return;
      }
      if (erro instanceof RegraDeNegocioError) {
        setMensagemDaApi(erro.mensagemDaApi);
        setEstadoEnvio('erroRegra');
        return;
      }
      if (erro instanceof ErroDeValidacaoError && !(erro.status === 409 && !erro.campos.length)) {
        const campos: Partial<Record<keyof Valores, string>> = {};
        let geral = erro.campos.length === 0;
        erro.campos.forEach(({ campo, chave }) => {
          if (chave !== null && Object.prototype.hasOwnProperty.call(enviados, campo)) {
            campos[campo as keyof Valores] = chave;
          } else {
            geral = true;
          }
        });
        recusar(campos, geral);
        return;
      }
      setEstadoEnvio('erroConexao');
    },
    [executar, recusar, valores],
  );

  const temAlteracao = (Object.keys(iniciais) as (keyof Valores)[]).some(
    (campo) => valores[campo] !== iniciais[campo],
  );

  return {
    valores,
    alterar,
    estadoEnvio,
    errosDeCampo,
    recusaGeral,
    mensagemDaApi,
    recusas,
    temAlteracao,
    salvo,
    enviar,
  };
}
