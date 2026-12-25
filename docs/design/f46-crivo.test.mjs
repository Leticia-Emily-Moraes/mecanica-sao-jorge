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

const anotacao = (codigo) =>
  secao(8).split(`\n${codigo}, `)[1].split('```text\n')[1].split('```')[0].replace(/\s+/g, ' ');

test('should trap and return the dialog focus when the focus order is annotated', () => {
  const ordem = anotacao('N1');

  assert.match(ordem, /Diálogo: foco no título ao abrir, preso \(.+?\) e devolvido à vaga/);
});

test('should announce failures and slot changes when announcements are annotated', () => {
  const [polite, assertive] = anotacao('N3').split('Com prioridade (assertive):');
  const erros = ['carregar as vagas', 'carregar os pagamentos', 'ocupar a vaga', 'liberar a vaga', 'carregar mais parcelas'];

  assert.match(polite, /Vaga 02 ocupada/);
  assert.match(polite, /Vaga 01 liberada/);
  assert.deepEqual(erros.filter((erro) => !assertive.includes(`Não foi possível ${erro}`)), []);
});
