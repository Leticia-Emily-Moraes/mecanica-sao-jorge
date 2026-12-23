import { useRouter } from 'expo-router';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import type { TextInput } from 'react-native';

import { CatalogFormLayout, textoDoErro } from '@/components/catalogo/catalog-form-layout';
import { CatalogNotFound } from '@/components/catalogo/catalog-not-found';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormActions } from '@/components/ui/form-actions';
import { InlineAlert } from '@/components/ui/inline-alert';
import { TextField, type TextFieldProps } from '@/components/ui/text-field';
import { ToggleRow } from '@/components/ui/toggle-row';
import { useDiscardChangesGuard } from '@/hooks/use-discard-changes-guard';
import { useRestoreFocusOnClose } from '@/hooks/use-restore-focus-on-close';
import { useServiceForm } from '@/hooks/use-service-catalog';
import { t } from '@/i18n/strings';
import { parametrosDeAviso } from '@/navigation/route-params';
import type { Servico } from '@/services/service-catalog-types';
import { NOME_SERVICO_MAXIMO } from '@/validators/catalog-forms';

type CampoDeTexto = 'nome' | 'valorPadraoMaoObra' | 'tempoEstimadoHoras';

const ORDEM_DOS_CAMPOS: readonly CampoDeTexto[] = [
  'nome',
  'valorPadraoMaoObra',
  'tempoEstimadoHoras',
];

export interface ServiceFormProps {
  /** `null` cadastra; com item, edita. */
  readonly servico: Servico | null;
}

export function ServiceForm({ servico }: ServiceFormProps): ReactElement {
  const router = useRouter();
  const form = useServiceForm(servico);
  const guarda = useDiscardChangesGuard(
    form.temAlteracao && form.estadoEnvio !== 'salvo' && form.estadoEnvio !== 'naoEncontrado',
  );
  const [confirmando, setConfirmando] = useState(false);
  const refs = useRef<Partial<Record<CampoDeTexto, TextInput | null>>>({});
  const toggleRef = useRestoreFocusOnClose(confirmando);
  const enviando = form.estadoEnvio === 'enviando';
  const editando = servico !== null;

  useEffect(() => {
    if (form.estadoEnvio === 'salvo') {
      router.dismissTo({
        pathname: '/catalogo',
        params: parametrosDeAviso(editando ? 'servicoAtualizado' : 'servicoCadastrado'),
      });
    }
  }, [form.estadoEnvio, editando, router]);

  useEffect(() => {
    const primeiro = ORDEM_DOS_CAMPOS.find((campo) => form.errosDeCampo[campo] !== undefined);
    if (form.recusas > 0 && primeiro !== undefined) {
      refs.current[primeiro]?.focus();
    }
    // Só uma recusa nova move o foco.
  }, [form.recusas]);

  function voltar(): void {
    router.back();
  }

  function alternarSituacao(ativo: boolean): void {
    // Inativar pede confirmação; reativar grava na hora (PRD, premissa 8).
    if (ativo) {
      void form.enviar({ ativo: true });
      return;
    }
    setConfirmando(true);
  }

  function inativar(): void {
    setConfirmando(false);
    void form.enviar({ ativo: false });
  }

  function campo(
    nome: CampoDeTexto,
    chave: 'nome' | 'valor' | 'tempo',
    extras: Partial<TextFieldProps>,
  ): ReactElement {
    return (
      <TextField
        ref={(input) => {
          refs.current[nome] = input;
        }}
        label={t(`catalogo.servicos.form.${chave}.rotulo`)}
        placeholder={t(`catalogo.servicos.form.${chave}.exemplo`)}
        value={form.valores[nome]}
        onChangeText={(valor) => form.alterar(nome, valor)}
        errorMessage={textoDoErro(form.errosDeCampo[nome])}
        editable={!enviando}
        detailedError
        {...extras}
      />
    );
  }

  const titulo = editando ? t('catalogo.servicos.editar') : t('catalogo.servicos.novo');
  if (form.estadoEnvio === 'naoEncontrado') {
    return <CatalogNotFound title={titulo} onBack={voltar} />;
  }

  const temErro = form.recusaGeral || Object.values(form.errosDeCampo).some(Boolean);
  let faixa: string | null = null;
  if (form.estadoEnvio === 'erroConexao') {
    faixa = t('catalogo.erro.salvarConexao');
  } else if (form.estadoEnvio === 'erroValidacao' && temErro) {
    faixa = t('catalogo.erro.revise');
  }

  return (
    <CatalogFormLayout
      title={titulo}
      onBack={voltar}
      guarda={guarda}
    >
      {faixa === null ? null : <InlineAlert message={faixa} tone="warning" />}
      {servico !== null && !servico.ativo ? (
        <InlineAlert message={t('catalogo.servicos.avisoInativo')} tone="info" />
      ) : null}
      {campo('nome', 'nome', { maxLength: NOME_SERVICO_MAXIMO, autoCapitalize: 'sentences' })}
      {campo('valorPadraoMaoObra', 'valor', { keyboardType: 'decimal-pad' })}
      {campo('tempoEstimadoHoras', 'tempo', { keyboardType: 'decimal-pad' })}
      {editando ? (
        <ToggleRow
          ref={toggleRef}
          label={t('catalogo.servicos.situacao')}
          valueLabel={
            form.valores.ativo
              ? t('catalogo.servicos.ativo')
              : t('catalogo.servicos.inativo')
          }
          checked={form.valores.ativo}
          onToggle={alternarSituacao}
          disabled={enviando}
        />
      ) : null}
      <FormActions>
        <Button
          label={editando ? t('catalogo.acao.salvarAlteracoes') : t('catalogo.acao.salvar')}
          onPress={() => void form.enviar()}
          loading={enviando}
          loadingLabel={t('catalogo.acao.salvando')}
        />
        <Button
          label={t('catalogo.acao.cancelar')}
          onPress={voltar}
          variant="secondary"
          disabled={enviando}
        />
      </FormActions>
      <ConfirmDialog
        visible={confirmando}
        stacked
        confirmFirst
        title={t('catalogo.servicos.inativar.titulo')}
        message={t('catalogo.servicos.inativar.mensagem')}
        closeLabel={t('comum.botaoFechar.rotulo')}
        cancelLabel={t('catalogo.acao.voltar')}
        confirmLabel={t('catalogo.servicos.inativar.confirmar')}
        onCancel={() => setConfirmando(false)}
        onConfirm={inativar}
      />
    </CatalogFormLayout>
  );
}
