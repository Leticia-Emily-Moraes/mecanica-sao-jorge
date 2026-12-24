import { useRouter } from 'expo-router';
import { type ReactElement, useEffect, useRef } from 'react';
import { Pressable, Text, type TextInput, View } from 'react-native';

import { CatalogFormLayout, textoDoErro } from '@/components/catalogo/catalog-form-layout';
import { CatalogNotFound } from '@/components/catalogo/catalog-not-found';
import { PartSummary } from '@/components/catalogo/part-summary';
import { Button } from '@/components/ui/button';
import { FormActions } from '@/components/ui/form-actions';
import { InlineAlert } from '@/components/ui/inline-alert';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import { lerInteiro } from '@/formatters/decimal-input';
import { useDiscardChangesGuard } from '@/hooks/use-discard-changes-guard';
import { useMovementForm } from '@/hooks/use-stock-movements';
import { t } from '@/i18n/strings';
import { parametrosDeAviso } from '@/navigation/route-params';
import { selecionarPeca } from '@/navigation/selected-catalog-item';
import type { PecaResumo } from '@/services/parts-types';
import type { TipoDeMovimentacao } from '@/services/stock-movements-types';
import { useFocusRing } from '@/theme/use-focus-ring';
import { MOTIVO_MAXIMO } from '@/validators/catalog-forms';

import { styles } from './movement-form.styles';

export interface MovementFormProps {
  readonly peca: PecaResumo;
}

export function MovementForm({ peca }: MovementFormProps): ReactElement {
  const router = useRouter();
  const form = useMovementForm(peca);
  const guarda = useDiscardChangesGuard(
    form.temAlteracao && form.estadoEnvio !== 'salvo' && form.estadoEnvio !== 'naoEncontrado',
  );
  const quantidadeRef = useRef<TextInput>(null);
  const motivoRef = useRef<TextInput>(null);
  const linkFocus = useFocusRing();
  const enviando = form.estadoEnvio === 'enviando';
  const { tipo, quantidade, motivo } = form.valores;
  const erros = form.errosDeCampo;
  const ajuste = tipo === 'AJUSTE';
  const saldo = form.saldoDisponivel ?? peca.quantidadeEstoque;
  const titulo = t('catalogo.movimentacao.titulo');

  useEffect(() => {
    if (form.estadoEnvio === 'salvo' && form.salvo !== null) {
      selecionarPeca({ ...peca, quantidadeEstoque: form.salvo.quantidadePosterior });
      router.replace({
        pathname: `/catalogo/pecas/${peca.id}/historico`,
        params: parametrosDeAviso('movimentacaoRegistrada'),
      });
    }
  }, [form.estadoEnvio, form.salvo, peca, router]);

  useEffect(() => {
    // Com o tipo em falta o foco não salta para um campo abaixo dele.
    if (form.recusas === 0 || erros.tipo !== undefined) {
      return;
    }
    if (erros.quantidade !== undefined) {
      quantidadeRef.current?.focus();
    } else if (erros.motivo !== undefined) {
      motivoRef.current?.focus();
    }
    // Só uma recusa nova move o foco.
  }, [form.recusas]);

  function voltar(): void {
    router.back();
  }

  function trocarTipo(novo: TipoDeMovimentacao): void {
    form.alterar('tipo', novo);
    // A recusa da quantidade valia para o tipo anterior.
    form.alterar('quantidade', quantidade);
  }

  function erroDaQuantidade(): string | undefined {
    const chave = erros.quantidade;
    if (chave === 'movimentacao.form.quantidade.invalida' && ajuste) {
      return t('movimentacao.form.quantidade.contagemInvalida');
    }
    const insuficiente = chave === 'movimentacao.form.quantidade.insuficiente';
    if (insuficiente && form.saldoDisponivel !== null) {
      return t('movimentacao.form.quantidade.insuficienteComSaldo', {
        saldo: form.saldoDisponivel,
      });
    }
    return textoDoErro(chave);
  }

  if (form.estadoEnvio === 'naoEncontrado') {
    return <CatalogNotFound title={titulo} onBack={voltar} />;
  }

  const temErro = form.recusaGeral || Object.values(erros).some(Boolean);
  let faixa: string | null = null;
  if (form.estadoEnvio === 'erroConexao') {
    faixa = form.gravacaoSimultanea
      ? t('catalogo.movimentacao.erro.gravacaoSimultanea')
      : t('catalogo.movimentacao.erro.conexao');
  } else if (form.estadoEnvio === 'erroValidacao' && temErro) {
    faixa = t('catalogo.erro.revise');
  }
  const saida = tipo === 'SAIDA' ? lerInteiro(quantidade) : null;
  const saldoAposSaida = saida !== null && saida > 0 && saida <= saldo ? saldo - saida : null;
  const erroDoTipo = textoDoErro(erros.tipo);

  return (
    <CatalogFormLayout
      title={titulo}
      onBack={voltar}
      guarda={guarda}
      footer={
        <FormActions>
          <Button
            label={
              form.estadoEnvio === 'erroConexao' && form.gravacaoSimultanea
                ? t('catalogo.acao.tentarNovamente')
                : t('catalogo.movimentacao.registrar')
            }
            onPress={() => void form.enviar()}
            loading={enviando}
            loadingLabel={t('catalogo.movimentacao.registrando')}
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
      <PartSummary
        titulo={t('catalogo.movimentacao.peca', { nome: peca.nome, codigo: peca.codigo })}
        quantidade={saldo}
        minimo={peca.estoqueMinimo}
      />
      <View style={styles.group}>
        <Text style={styles.groupLabel}>{t('catalogo.movimentacao.tipo.rotulo')}</Text>
        <SegmentedControl<TipoDeMovimentacao>
          label={t('catalogo.movimentacao.tipo.rotulo')}
          kind="radio"
          value={tipo}
          onChange={trocarTipo}
          disabled={enviando}
          invalid={erroDoTipo !== undefined}
          options={[
            { value: 'ENTRADA', label: t('catalogo.movimentacao.tipo.entrada') },
            { value: 'SAIDA', label: t('catalogo.movimentacao.tipo.saida') },
            { value: 'AJUSTE', label: t('catalogo.movimentacao.tipo.ajuste') },
          ]}
        />
        {erroDoTipo === undefined ? null : (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
            {erroDoTipo}
          </Text>
        )}
      </View>
      <TextField
        ref={quantidadeRef}
        label={
          ajuste
            ? t('catalogo.movimentacao.contagem.rotulo')
            : t('catalogo.movimentacao.quantidade.rotulo')
        }
        placeholder={t('catalogo.movimentacao.quantidade.exemplo')}
        helperText={ajuste ? t('catalogo.movimentacao.contagem.ajuda') : undefined}
        value={quantidade}
        onChangeText={(valor) => form.alterar('quantidade', valor)}
        errorMessage={erroDaQuantidade()}
        keyboardType="number-pad"
        editable={!enviando}
        detailedError
      />
      {saldoAposSaida === null ? null : (
        <Text accessibilityLiveRegion="polite" style={styles.balance}>
          {t('catalogo.movimentacao.saldoAposSaida', { quantidade: saldoAposSaida })}
        </Text>
      )}
      <TextField
        ref={motivoRef}
        label={t('catalogo.movimentacao.motivo.rotulo')}
        placeholder={
          ajuste
            ? t('catalogo.movimentacao.motivo.exemploAjuste')
            : t('catalogo.movimentacao.motivo.exemplo')
        }
        helperText={t('catalogo.movimentacao.motivo.ajuda')}
        value={motivo}
        onChangeText={(valor) => form.alterar('motivo', valor)}
        errorMessage={textoDoErro(erros.motivo)}
        maxLength={MOTIVO_MAXIMO}
        editable={!enviando}
        detailedError
      />
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push(`/catalogo/pecas/${peca.id}/historico`)}
        onFocus={linkFocus.onFocus}
        onBlur={linkFocus.onBlur}
        style={[styles.link, linkFocus.focusRingStyle]}
      >
        <Text style={styles.linkText}>{t('catalogo.movimentacao.verHistorico')}</Text>
      </Pressable>
    </CatalogFormLayout>
  );
}
