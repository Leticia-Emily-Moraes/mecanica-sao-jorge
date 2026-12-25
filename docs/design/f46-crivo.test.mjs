// QA da F46: cruza o documento do protótipo com o repositório. Não toca o Figma.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const ler = (caminho) => fs.readFileSync(new URL(caminho, import.meta.url), 'utf8');
const doc = ler('./F46-prototipo-inicio.md');
const strings = ler('../../apps/mobile/src/i18n/strings.ts');

const secao = (numero) => doc.split(`\n## ${numero}.`)[1].split('\n## ')[0];

test('should not collide when new keys are compared with the app strings', () => {
  const novas = [...secao(7).matchAll(/^\| `([^`]+)`/gm)].map((m) => m[1]);

  const repetidas = novas.filter((chave) => strings.includes(`'${chave}'`));

  assert.ok(novas.length > 0);
  assert.deepEqual(repetidas, []);
});

test('should list every frame code when a Present script cites it', () => {
  const listados = new Set([...secao(3).matchAll(/\b([AORLTN]\d[a-z]?)\b/g)].map((m) => m[1]));

  const citados = [...secao(4).matchAll(/\b([AORL]\d[a-z]?)\b/g)].map((m) => m[1]);

  assert.ok(citados.length > 0);
  assert.deepEqual(citados.filter((codigo) => !listados.has(codigo)), []);
});

test('should reach 44x44 when Perfil and Voltar are measured', () => {
  const [, largura, altura] = secao(8).match(/Perfil e Voltar medem (\d+) × (\d+)/);

  assert.ok(Number(largura) >= 44 && Number(altura) >= 44, `${largura}x${altura}`);
});

const luminancia = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('should reach 3:1 when the selected tab pill is compared with the bar', () => {
  const [, pilula, barra] = secao(8).match(/\| Pílula da aba selecionada sobre a barra \| `(#\w{6})` \| `(#\w{6})`/);
  const razao = (luminancia(pilula) + 0.05) / (luminancia(barra) + 0.05);

  assert.ok(razao >= 3, razao.toFixed(2));
});
