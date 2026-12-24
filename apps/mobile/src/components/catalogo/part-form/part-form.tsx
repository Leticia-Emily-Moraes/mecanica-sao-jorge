import { useRouter } from 'expo-router';
import { type ReactElement, useEffect, useRef } from 'react';
import type { TextInput } from 'react-native';

import { CatalogFormLayout, textoDoErro } from '@/components/catalogo/catalog-form-layout';
import { Button } from '@/components/ui/button';
import { FormActions } from '@/components/ui/form-actions';
import { InlineAlert } from '@/components/ui/inline-alert';
import { TextField, type TextFieldProps } from '@/components/ui/text-field';
import { useDiscardChangesGuard } from '@/hooks/use-discard-changes-guard';
import { useNewPartForm } from '@/hooks/use-parts';
import { t } from '@/i18n/strings';
import { parametrosDeAviso } from '@/navigation/route-params';
import type { PecaEntrada } from '@/services/parts-service';
import { CODIGO_PECA_MAXIMO, NOME_PECA_MAXIMO } from '@/validators/catalog-forms';

/** Ordem do frame P6; é também a ordem do foco no primeiro campo inválido. */
const ORDEM_DOS_CAMPOS: readonly (keyof PecaEntrada)[] = [
  'nome',
  'codigo',
  'custo',
  'precoVenda',
  'estoqueMinimo',
  'quantidadeInicial',
];

export function PartForm(): ReactElement {
  const router = useRouter();
  const form = useNewPartForm();
  const guarda = useDiscardChangesGuard(form.temAlteracao && form.estadoEnvio !== 'salvo');
  const refs = useRef<Partial<Record<keyof PecaEntrada, TextInput | null>>>({});
  const enviando = form.estadoEnvio === 'enviando';

  useEffect(() => {
    if (form.estadoEnvio === 'salvo') {
      router.dismissTo({ pathname: '/catalogo', params: parametrosDeAviso('pecaCadastrada') });
    }
  }, [form.estadoEnvio, router]);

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

  function campo(
    nome: keyof PecaEntrada,
    rotulo: string,
    exemplo: string,
    extras: Partial<TextFieldProps>,
  ): ReactElement {
    return (
      <TextField
        ref={(input) => {
          refs.current[nome] = input;
        }}
        label={rotulo}
        placeholder={exemplo}
        value={form.valores[nome]}
        onChangeText={(valor) => form.alterar(nome, valor)}
        errorMessage={textoDoErro(form.errosDeCampo[nome])}
        editable={!enviando}
        detailedError
        {...extras}
      />
    );
  }

  const temErro = form.recusaGeral || Object.values(form.errosDeCampo).some(Boolean);
  let faixa: string | null = null;
  if (form.estadoEnvio === 'erroConexao') {
    faixa = t('catalogo.erro.salvarConexao');
  } else if (form.estadoEnvio === 'erroValidacao' && temErro) {
    faixa = t('catalogo.erro.revise');
  }
  const exemploDeValor = t('catalogo.pecas.form.valor.exemplo');

  return (
    <CatalogFormLayout
      title={t('catalogo.pecas.nova')}
      onBack={voltar}
      guarda={guarda}
      footer={
        <FormActions>
          <Button
            label={t('catalogo.acao.salvar')}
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
      }
    >
      {faixa === null ? null : <InlineAlert message={faixa} tone="warning" />}
      {campo('nome', t('catalogo.pecas.form.nome.rotulo'), t('catalogo.pecas.form.nome.exemplo'), {
        maxLength: NOME_PECA_MAXIMO,
        autoCapitalize: 'sentences',
      })}
      {campo(
        'codigo',
        t('catalogo.pecas.form.codigo.rotulo'),
        t('catalogo.pecas.form.codigo.exemplo'),
        { maxLength: CODIGO_PECA_MAXIMO, autoCapitalize: 'characters', autoCorrect: false },
      )}
      {campo('custo', t('catalogo.pecas.form.custo.rotulo'), exemploDeValor, {
        keyboardType: 'decimal-pad',
      })}
      {campo('precoVenda', t('catalogo.pecas.form.preco.rotulo'), exemploDeValor, {
        keyboardType: 'decimal-pad',
      })}
      {campo(
        'estoqueMinimo',
        t('catalogo.pecas.form.minimo.rotulo'),
        t('catalogo.pecas.form.minimo.exemplo'),
        { keyboardType: 'number-pad' },
      )}
      {campo(
        'quantidadeInicial',
        t('catalogo.pecas.form.quantidadeInicial.rotulo'),
        t('catalogo.pecas.form.quantidadeInicial.exemplo'),
        { keyboardType: 'number-pad' },
      )}
    </CatalogFormLayout>
  );
}
