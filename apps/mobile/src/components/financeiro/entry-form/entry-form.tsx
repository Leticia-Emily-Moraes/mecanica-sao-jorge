import { Ionicons } from '@expo/vector-icons';
import { type ReactElement, useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Keyboard,
  Text,
  type TextInput,
  View,
} from 'react-native';

import { CatalogFormLayout, textoDoErro } from '@/components/catalogo/catalog-form-layout';
import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import { mascararDia } from '@/formatters/order-date';
import { useAnnounce } from '@/hooks/use-announce';
import { useDiscardChangesGuard } from '@/hooks/use-discard-changes-guard';
import {
  DESCRICAO_MAXIMA,
  type TipoLancamento,
  TIPOS_DE_LANCAMENTO,
  useEntryForm,
} from '@/hooks/use-entry-form';
import { type ChaveTexto, t } from '@/i18n/strings';

import { styles, visual } from './entry-form.styles';

const ROTULOS: Readonly<Record<TipoLancamento, ChaveTexto>> = {
  ENTRADA: 'fin.tipo.entrada',
  SAIDA: 'fin.tipo.saida',
};

export interface EntryFormProps {
  readonly onSair: () => void;
  readonly onRegistrado: () => void;
}

/** "Novo lançamento" manual (F43, FM1 a FM6). Sem edição nem estorno: lançamento é imutável. */
export function EntryForm({ onSair, onRegistrado }: EntryFormProps): ReactElement {
  const form = useEntryForm();
  const { valores, errosDeCampo, estadoEnvio, recusas, jaRegistrado } = form;
  const tipoRef = useRef<Text>(null);
  const valorRef = useRef<TextInput>(null);
  const descricaoRef = useRef<TextInput>(null);
  const dataRef = useRef<TextInput>(null);
  const enviando = estadoEnvio === 'enviando';
  const guarda = useDiscardChangesGuard(
    form.temAlteracao && !jaRegistrado && estadoEnvio !== 'salvo',
  );
  const erroDoTipo = textoDoErro(errosDeCampo.tipo);
  useAnnounce(enviando ? t('fin.manual.salvando') : null);
  useAnnounce(erroDoTipo ?? null);

  useEffect(() => {
    if (estadoEnvio === 'salvo') {
      onRegistrado();
    }
    // Só a mudança de estado dispara a saída; `onRegistrado` é recriada a cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estadoEnvio]);

  useEffect(() => {
    if (recusas === 0) {
      return;
    }
    if (errosDeCampo.tipo !== undefined) {
      Keyboard.dismiss();
      const alvo = findNodeHandle(tipoRef.current);
      if (alvo !== null) {
        AccessibilityInfo.setAccessibilityFocus(alvo);
      }
    } else if (errosDeCampo.valor !== undefined) {
      valorRef.current?.focus();
    } else if (errosDeCampo.descricao !== undefined) {
      descricaoRef.current?.focus();
    } else if (errosDeCampo.data !== undefined) {
      dataRef.current?.focus();
    }
    // Só uma recusa nova move o foco.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recusas]);

  function voltar(): void {
    if (!enviando) {
      onSair();
    }
  }

  const falhou =
    estadoEnvio === 'erroConexao' ||
    estadoEnvio === 'erroRegra' ||
    estadoEnvio === 'naoEncontrado' ||
    (estadoEnvio === 'erroValidacao' && form.recusaGeral);

  return (
    <CatalogFormLayout title={t('fin.manual.titulo')} onBack={voltar} guarda={guarda}>
      <View style={styles.form}>
        <View style={styles.group}>
          <Text style={styles.label}>{t('fin.manual.tipo')}</Text>
          <SegmentedControl<TipoLancamento>
            label={t('fin.manual.tipo')}
            kind="radio"
            value={valores.tipo === '' ? null : valores.tipo}
            onChange={(tipo) => form.alterar('tipo', tipo)}
            disabled={enviando}
            invalid={erroDoTipo !== undefined}
            options={TIPOS_DE_LANCAMENTO.map((tipo) => ({ value: tipo, label: t(ROTULOS[tipo]) }))}
          />
          {erroDoTipo === undefined ? null : (
            <View style={styles.errorRow}>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Ionicons
                  name="warning-outline"
                  size={visual.errorIconSize}
                  color={visual.errorColor}
                />
              </View>
              <Text
                ref={tipoRef}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                style={styles.error}
              >
                {erroDoTipo}
              </Text>
            </View>
          )}
        </View>
        <TextField
          ref={valorRef}
          label={t('fin.manual.valor')}
          placeholder={t('fin.manual.valorExemplo')}
          value={valores.valor}
          onChangeText={(texto) => form.alterar('valor', texto)}
          keyboardType="decimal-pad"
          maxLength={14}
          prefix={t('fin.pagamento.prefixo')}
          editable={!enviando}
          errorMessage={textoDoErro(errosDeCampo.valor)}
          detailedError
          flush
        />
        <TextField
          ref={descricaoRef}
          label={t('fin.manual.descricao')}
          placeholder={t('fin.manual.descricaoExemplo')}
          value={valores.descricao}
          onChangeText={(texto) => form.alterar('descricao', texto)}
          multiline
          maxLength={DESCRICAO_MAXIMA}
          editable={!enviando}
          errorMessage={textoDoErro(errosDeCampo.descricao)}
          detailedError
          flush
        />
        <TextField
          ref={dataRef}
          label={t('fin.manual.data')}
          placeholder={t('fin.manual.dataExemplo')}
          value={valores.data}
          onChangeText={(texto) => form.alterar('data', mascararDia(texto))}
          keyboardType="number-pad"
          editable={!enviando}
          errorMessage={textoDoErro(errosDeCampo.data)}
          detailedError
          flush
        />
        {falhou ? (
          <InlineAlert
            message={t(jaRegistrado ? 'fin.manual.jaRegistrado' : 'fin.manual.falha')}
            tone="warning"
            flush
          />
        ) : null}
        {jaRegistrado ? null : (
          <Button
            label={t(
              estadoEnvio === 'erroConexao' ? 'fin.comum.tentarNovamente' : 'fin.manual.salvar',
            )}
            onPress={() => void form.enviar()}
            loading={enviando}
            loadingLabel={t('fin.manual.salvando')}
          />
        )}
        <Button
          label={t(jaRegistrado ? 'fin.detalhe.voltarLista' : 'fin.manual.cancelar')}
          onPress={voltar}
          variant="secondary"
          disabled={enviando}
        />
      </View>
    </CatalogFormLayout>
  );
}
