import { type ReactElement, useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, type TextInput, View } from 'react-native';

import { OrderClientField } from '@/components/ordens/order-client-field';
import { OrderVehicleField } from '@/components/ordens/order-vehicle-field';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import type { SelectFieldHandle } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { formatarDia, hojeNaOficina } from '@/formatters/order-date';
import type { OrderClientOptions } from '@/hooks/use-order-client-options';
import type { OrderForm } from '@/hooks/use-order-form';
import type { OrderVehicleOptions } from '@/hooks/use-order-vehicle-options';
import { isChaveTexto, t } from '@/i18n/strings';
import { CAMPOS_DA_OS, type CampoDaOs, MAX_DESCRICAO } from '@/validators/order-form';

import { styles } from './order-create-form.styles';

/** `dd/mm/aaaa`. */
const TAMANHO_DA_DATA = 10;

export interface OrderCreateFormProps {
  readonly form: OrderForm;
  readonly clientes: OrderClientOptions;
  readonly veiculos: OrderVehicleOptions;
  readonly onCancel: () => void;
  readonly onRegisterVehicle: (clienteId: number) => void;
}

function textoDoErro(chave: string | undefined): string | undefined {
  if (chave === undefined) {
    return undefined;
  }
  return isChaveTexto(chave)
    ? t(chave, { data: formatarDia(hojeNaOficina()) })
    : t('os.criar.erro.campoRecusado');
}

/** Texto da faixa do topo: resumo da validação, recusa da API ou falha de conexão. */
function textoDaFaixa(form: OrderForm, quantidade: number): string | null {
  switch (form.estadoEnvio) {
    case 'erroConexao':
      return t('os.criar.erro.salvar');
    case 'erroRegra':
    case 'naoEncontrado':
      return form.mensagemDaApi ?? t('os.criar.erro.salvar');
    case 'erroValidacao':
      if (quantidade === 0) {
        return form.recusaGeral ? t('os.criar.erro.salvar') : null;
      }
      return quantidade === 1
        ? t('os.criar.erro.resumo.um')
        : t('os.criar.erro.resumo.varios', { quantidade });
    default:
      return null;
  }
}

/**
 * Campos e ações da nova OS (F28, N1–N12). Validação e envio são do hook; aqui
 * se mostra o estado e se leva o foco ao primeiro campo inválido.
 */
export function OrderCreateForm({
  form,
  clientes,
  veiculos,
  onCancel,
  onRegisterVehicle,
}: OrderCreateFormProps): ReactElement {
  const clienteRef = useRef<SelectFieldHandle>(null);
  const veiculoRef = useRef<SelectFieldHandle>(null);
  const descricaoRef = useRef<TextInput>(null);
  const previsaoRef = useRef<TextInput>(null);

  const { valores, errosDeCampo, recusas, cliente } = form;
  // Depois de salvo, segue travado até a tela sair.
  const enviando = form.estadoEnvio === 'enviando' || form.estadoEnvio === 'salvo';
  const faixa = textoDaFaixa(form, CAMPOS_DA_OS.filter((campo) => errosDeCampo[campo]).length);
  const semVeiculo =
    veiculos.opcoes.tipo === 'sucesso' && veiculos.opcoes.veiculos.length === 0 && cliente !== null;

  useEffect(() => {
    if (recusas === 0) {
      return;
    }
    const refs: Record<CampoDaOs, { readonly current: { focus: () => void } | null }> = {
      clienteId: clienteRef,
      veiculoId: veiculoRef,
      descricaoProblema: descricaoRef,
      previsaoEntrega: previsaoRef,
    };
    const primeiro = CAMPOS_DA_OS.find((campo) => errosDeCampo[campo] !== undefined);
    if (primeiro !== undefined) {
      refs[primeiro].current?.focus();
    }
    // Só uma recusa nova move o foco; editar o campo não o devolve ao primeiro erro.
  }, [recusas]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View>
          {faixa === null ? null : <InlineAlert message={faixa} />}
          <OrderClientField
            ref={clienteRef}
            cliente={cliente}
            opcoes={clientes}
            errorMessage={textoDoErro(errosDeCampo.clienteId)}
            disabled={enviando}
            onSelect={form.escolherCliente}
          />
          <OrderVehicleField
            ref={veiculoRef}
            opcoes={veiculos.opcoes}
            veiculoId={valores.veiculoId}
            nomeDoCliente={cliente?.nome ?? ''}
            errorMessage={textoDoErro(errosDeCampo.veiculoId)}
            disabled={enviando}
            onSelect={form.escolherVeiculo}
            onRetry={veiculos.tentarNovamente}
          />
          <TextField
            ref={descricaoRef}
            label={t('os.criar.problema.rotulo')}
            placeholder={t('os.criar.problema.placeholder')}
            value={valores.descricaoProblema}
            onChangeText={form.escreverDescricao}
            errorMessage={textoDoErro(errosDeCampo.descricaoProblema)}
            detailedError
            editable={!enviando}
            multiline
            maxLength={MAX_DESCRICAO}
            autoComplete="off"
            importantForAutofill="no"
          />
          <TextField
            ref={previsaoRef}
            label={t('os.criar.previsao.rotulo')}
            placeholder={t('os.criar.previsao.placeholder')}
            value={valores.previsaoEntrega}
            onChangeText={form.escreverPrevisao}
            errorMessage={textoDoErro(errosDeCampo.previsaoEntrega)}
            detailedError
            editable={!enviando}
            keyboardType="number-pad"
            maxLength={TAMANHO_DA_DATA}
            autoComplete="off"
            importantForAutofill="no"
          />
          {faixa === null && !enviando && !semVeiculo ? (
            <InlineAlert tone="info" message={t('os.criar.aviso.statusInicial')} />
          ) : null}
        </View>

        <View style={styles.actions}>
          {semVeiculo ? (
            <Button
              label={t('os.criar.cadastrarVeiculo')}
              variant="secondary"
              onPress={() => onRegisterVehicle(cliente.id)}
            />
          ) : null}
          <Button
            label={
              form.estadoEnvio === 'erroConexao'
                ? t('app.erro.tentarNovamente')
                : t('os.criar.abrir')
            }
            onPress={() => void form.enviar()}
            loading={enviando}
            loadingLabel={t('os.criar.abrindo')}
            disabled={semVeiculo}
          />
          {semVeiculo ? null : (
            <Button
              label={t('os.criar.cancelar')}
              variant="secondary"
              onPress={onCancel}
              disabled={enviando}
            />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
