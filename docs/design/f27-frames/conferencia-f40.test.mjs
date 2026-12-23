// Testes de regressão do documento de conferência F27 x F40.
// Só verificam o repositório: caminhos citados existem e o documento mantém suas ressalvas.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const daRaiz = (relativo) => fileURLToPath(new URL(`../../../${relativo}`, import.meta.url));
const doc = readFileSync(daRaiz('docs/design/F27-conferencia-componentes-f40.md'), 'utf8');

const NOVOS_UI = ['list-card', 'segmented-control', 'toggle-row'];
const NOVOS_CATALOGO = ['service-card', 'part-card', 'movement-row'];

const arquivoDoComponente = (grupo, nome) =>
  daRaiz(`apps/mobile/src/components/${grupo}/${nome}/${nome}.tsx`);

describe('conferência F27 x F40: caminhos de código citados', () => {
  const citados = [...doc.matchAll(/`(ui|menu)\/([a-z-]+)`/g)].map(([, grupo, nome]) => ({
    grupo,
    nome,
  }));
  const existentes = citados.filter(({ grupo, nome }) => grupo !== 'ui' || !NOVOS_UI.includes(nome));

  it('should cite the base components compared when scanning the tables', () => {
    for (const nome of [
      'button',
      'text-field',
      'search-field',
      'read-only-field',
      'status-badge',
      'state-view',
      'confirm-dialog',
      'tab-bar-item',
    ]) {
      assert.ok(
        citados.some((c) => c.nome === nome),
        `falta citar ${nome}`,
      );
    }
  });

  it('should point to files that exist in apps/mobile when they are existing components', () => {
    assert.ok(existentes.length >= 15);
    for (const { grupo, nome } of existentes) {
      assert.ok(existsSync(arquivoDoComponente(grupo, nome)), `não existe: ${grupo}/${nome}`);
    }
  });

  it('should list as nonexistent only the files proposed as new when reading verdicts', () => {
    for (const nome of NOVOS_UI) {
      assert.ok(doc.includes(`ui/${nome}`), `proposta ausente: ui/${nome}`);
      assert.equal(existsSync(arquivoDoComponente('ui', nome)), false, `já existe: ui/${nome}`);
    }
    for (const nome of NOVOS_CATALOGO) {
      assert.ok(doc.includes(`catalogo/${nome}`), `proposta ausente: catalogo/${nome}`);
      assert.equal(existsSync(arquivoDoComponente('catalogo', nome)), false);
    }
  });

  it('should not propose a generic badge when the status badge is extended', () => {
    assert.ok(existsSync(arquivoDoComponente('ui', 'status-badge')));
    assert.equal(existsSync(arquivoDoComponente('ui', 'badge')), false);
    assert.match(doc, /Estender o `StatusBadge`/);
  });
});

describe('conferência F27 x F40: honestidade do documento', () => {
  it('should state that nothing was implemented when reading the header', () => {
    assert.match(doc, /Nada foi implementado/);
  });

  it('should state that Figma was not opened and nothing was run when reading section 1', () => {
    assert.match(doc, /Não abri o Figma/);
    assert.match(doc, /Não rodei o app, nem simulador, nem aparelho/);
    assert.match(doc, /Não rodei teste de componente/);
  });

  it('should not release the F36 when reading the header', () => {
    assert.match(doc, /sem versão nomeada nem aprovação registrada/);
    assert.match(doc, /não libera a F36/);
  });

  it('should list every Figma component id when reading the mapping', () => {
    for (const id of [
      '174:3037',
      '174:3063',
      '174:3064',
      '191:4124',
      '192:4154',
      '192:4185',
      '193:4158',
      '198:4357',
      '198:4358',
      '202:5048',
      '20:1532',
    ]) {
      assert.ok(doc.includes(id), `falta o id ${id}`);
    }
  });

  it('should not contain personal data when scanning the text', () => {
    assert.doesNotMatch(doc, /\d{3}\.\d{3}\.\d{3}-\d{2}/);
    assert.doesNotMatch(doc, /[\w.-]+@[\w.-]+\.[a-z]+/i);
  });
});
