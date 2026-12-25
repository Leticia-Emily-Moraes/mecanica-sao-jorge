// QA da F46: cruza o documento do protótipo com o repositório. Não toca o Figma.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';

const ler = (caminho) => fs.readFileSync(new URL(caminho, import.meta.url), 'utf8');
const doc = ler('./F46-prototipo-inicio.md');
const strings = ler('../../apps/mobile/src/i18n/strings.ts');

const secao = (numero) => doc.split(`\n## ${numero}.`)[1].split('\n## ')[0];

// Lê um pixel de PNG RGB/RGBA de 8 bits, sem entrelaçamento.
const lerPng = (caminho) => {
  const png = fs.readFileSync(new URL(caminho, import.meta.url));
  const largura = png.readUInt32BE(16);
  assert.equal(png[24], 8);
  assert.ok(png[25] === 2 || png[25] === 6);
  assert.equal(png[28], 0);
  const canais = png[25] === 6 ? 4 : 3;
  const partes = [];
  for (let i = 8; i < png.length; i += 12 + png.readUInt32BE(i)) {
    if (png.toString('latin1', i + 4, i + 8) === 'IDAT') {
      partes.push(png.subarray(i + 8, i + 8 + png.readUInt32BE(i)));
    }
  }
  const bruto = zlib.inflateSync(Buffer.concat(partes));
  const passo = largura * canais;
  const pixels = Buffer.alloc((bruto.length / (passo + 1)) * passo);
  for (let p = 0; p < pixels.length; p += 1) {
    const y = Math.floor(p / passo);
    const filtro = bruto[y * (passo + 1)];
    const a = p % passo >= canais ? pixels[p - canais] : 0;
    const b = y > 0 ? pixels[p - passo] : 0;
    const c = y > 0 && p % passo >= canais ? pixels[p - passo - canais] : 0;
    const [da, db, dc] = [a, b, c].map((v) => Math.abs(a + b - c - v));
    const paeth = da <= db && da <= dc ? a : db <= dc ? b : c;
    const previsto = [0, a, b, (a + b) >> 1, paeth][filtro];
    pixels[p] = (bruto[y * (passo + 1) + 1 + (p % passo)] + previsto) & 255;
  }
  return (x, y) => `#${pixels.toString('hex', y * passo + x * canais, y * passo + x * canais + 3)}`;
};

const estados = lerPng('./f46-capturas/01-estados-A1-A9.png');
const ocupada = '#1e3a3f';
const livre = '#8c8780';
// Quadros de 362 px a cada 442 px, a partir de x = 20; barra em y = 141.
const barra = (quadro) => [70, 181, 291].map((x) => estados(20 + quadro * 442 + x, 141));

for (const [codigo, quadro] of [['A1', 0], ['A5', 4], ['A7', 6]]) {
  test(`should paint slots 01 and 03 as occupied when ${codigo} shows 2 of 3`, () => {
    assert.deepEqual(barra(quadro), [ocupada, livre, ocupada]);
  });
}

for (const [codigo, quadro] of [['A3', 2], ['A8', 7]]) {
  test(`should paint every slot as free when ${codigo} shows 0 of 3`, () => {
    assert.deepEqual(barra(quadro), [livre, livre, livre]);
  });
}

// QA-16: retirar o todo depois de corrigir o frame 373:9735 e reexportar a captura.
test('should paint slots 01 and 03 as occupied when A6 shows 2 of 3', { todo: 'QA-16' }, () => {
  assert.deepEqual(barra(5), [ocupada, livre, ocupada]);
});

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
