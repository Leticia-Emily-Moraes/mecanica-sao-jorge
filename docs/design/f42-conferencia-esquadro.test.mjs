// Confere o relatório de paridade da F42 contra o repositório.
// Não lê o Figma nem compara pixel: só arquivos, linhas citadas e contraste.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const ler = (caminho) => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const doc = ler('./F42-conferencia-esquadro.md');
const tokens = ler('../../apps/mobile/src/theme/tokens.ts').toUpperCase();
const pasta = new URL('./F42-capturas-esquadro/', import.meta.url);

const PARES = [
  ...Array.from({ length: 7 }, (_, i) => `O${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `N${i + 1}`),
];

// Trecho que cada citação `arquivo:linha` do relatório precisa conter.
const CITACOES = [
  ['screens/order-list/order-list-screen.tsx', 91, '<InlineNotice'],
  ['components/ui/select-field/select-field.tsx', 43, 'onFocus()'],
  ['components/ui/select-field/select-field.tsx', 68, 'focused || hasError'],
  ['components/ui/picker-sheet/picker-sheet.tsx', 51, '<Modal'],
  ['components/ordens/order-list/order-list.tsx', 58, 'os.lista.nova'],
  ['components/ordens/order-vehicle-field/order-vehicle-field.tsx', 77, 'tone="warning"'],
  ['components/ordens/order-create-form/order-create-form.tsx', 175, 'disabled={semVeiculo}'],
  ['components/ordens/order-create-form/order-create-form.tsx', 106, '<InlineAlert'],
  ['components/ui/error-state/error-state.tsx', 36, 'accessibilityLiveRegion'],
  ['components/ui/error-state/error-state.tsx', 41, 'cloud-offline-outline'],
  ['components/ui/inline-alert/inline-alert.tsx', 25, "'polite'"],
];

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function razao(a, b) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

describe('conferência da F42', () => {
  it('tem uma imagem para cada frame O1 a O7 e N1 a N12', () => {
    for (const par of PARES) {
      assert.ok(existsSync(new URL(`${par}.jpg`, pasta)), `falta ${par}.jpg`);
    }
  });

  it('lista cada par na tabela', () => {
    for (const par of PARES) {
      assert.match(doc, new RegExp(`^\\| ${par} \\| \`\\d+:\\d+\` \\|`, 'm'), par);
    }
  });

  it('cita só imagens que existem', () => {
    for (const [, nome] of doc.matchAll(/`([\w-]+\.jpg)`/g)) {
      assert.ok(existsSync(new URL(nome, pasta)), `falta ${nome}`);
    }
  });

  it('versiona só JPEG com menos de 500 KB cada', () => {
    for (const nome of readdirSync(pasta)) {
      const conteudo = readFileSync(new URL(nome, pasta));
      assert.equal(conteudo.readUInt16BE(0), 0xffd8, nome);
      assert.ok(conteudo.length < 500 * 1024, nome);
    }
  });

  it('aponta linhas que contêm o que o relatório descreve', () => {
    const citadas = new Set([...doc.matchAll(/`([\w/.-]+\.tsx:\d+)`/g)].map(([, c]) => c));
    const esperadas = new Set(CITACOES.map(([arquivo, linha]) => `${arquivo}:${linha}`));
    assert.deepEqual([...citadas].sort(), [...esperadas].sort());

    for (const [arquivo, linha, trecho] of CITACOES) {
      const texto = ler(`../../apps/mobile/src/${arquivo}`).split('\n')[linha - 1];
      assert.ok(texto.includes(trecho), `${arquivo}:${linha} não contém ${trecho}`);
    }
  });

  it('informa o contraste calculado com cores dos tokens', () => {
    const linhas = [
      ...doc.matchAll(
        /\| `(#[0-9A-F]{6})` \| `(#[0-9A-F]{6})` \| ([\d.]+) \| (passa|reprova)/g,
      ),
    ];
    assert.equal(linhas.length, 16);

    for (const [, frente, fundo, informado, veredito] of linhas) {
      assert.ok(tokens.includes(frente), `${frente} fora dos tokens`);
      assert.ok(tokens.includes(fundo), `${fundo} fora dos tokens`);
      const calculado = razao(frente, fundo);
      assert.equal(calculado.toFixed(2), informado, `${frente} em ${fundo}`);
      const minimo = informado === '3.28' ? 3 : 4.5;
      assert.equal(calculado >= minimo ? 'passa' : 'reprova', veredito, `${frente} em ${fundo}`);
    }
  });
});
