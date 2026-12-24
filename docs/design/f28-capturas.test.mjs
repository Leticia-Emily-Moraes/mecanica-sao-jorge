// Confere as capturas versionadas do protótipo de Ordens de Serviço (F28).
// Só mede pixel e nome de arquivo: não lê o Figma nem prova navegação.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const pasta = new URL('./f28-capturas/', import.meta.url);
const dicionario = readFileSync(new URL('./F28-textos-i18n.md', import.meta.url), 'utf8');
const PETRO = [0x1e, 0x3a, 0x3f];
const PRIMARY = [0xb5, 0x45, 0x3d];

function intervalo(prefixo, de, ate) {
  return Array.from({ length: ate - de + 1 }, (_, i) => `${prefixo}${de + i}`);
}

const FRAMES = [
  ...intervalo('O', 1, 15),
  ...intervalo('N', 1, 12),
  ...intervalo('D', 1, 30),
  ...intervalo('T', 1, 13),
  ...intervalo('P', 2, 23),
  'X1',
];

const COM_ACAO_PRIMARIA = [
  'O1', 'O2', 'O4', ...intervalo('O', 5, 15),
  ...intervalo('N', 1, 5), 'N7', ...intervalo('N', 9, 12),
  'D3', 'D5', 'D9', 'D11', 'D12', 'D14', ...intervalo('D', 18, 23),
  'T1', 'T3', 'T4', 'T5', ...intervalo('T', 8, 13),
  'P2', 'P3', 'P5', 'P6', 'P7', 'P8', 'P9', 'P11', 'P13', 'P15', 'P17', 'P19', 'P20', 'P22',
  'X1',
];

const arquivos = new Map(
  readdirSync(pasta)
    .filter((nome) => nome.endsWith('.png') && !nome.startsWith('F29'))
    .map((nome) => [nome.split('-')[0], nome]),
);

function decodificar(nome) {
  const png = readFileSync(new URL(nome, pasta));
  const idat = [];
  let largura, altura, profundidade, tipo;
  for (let p = 8; p < png.length; ) {
    const tamanho = png.readUInt32BE(p);
    const bloco = png.toString('ascii', p + 4, p + 8);
    const dados = png.subarray(p + 8, p + 8 + tamanho);
    if (bloco === 'IHDR') {
      [largura, altura] = [dados.readUInt32BE(0), dados.readUInt32BE(4)];
      [profundidade, tipo] = [dados[8], dados[9]];
    }
    if (bloco === 'IDAT') idat.push(dados);
    p += 12 + tamanho;
  }
  const canais = { 2: 3, 6: 4 }[tipo];
  assert.ok(canais && profundidade === 8, `formato PNG não suportado em ${nome}`);

  const bruto = inflateSync(Buffer.concat(idat));
  const linha = largura * canais;
  const pixels = Buffer.alloc(altura * linha);
  for (let y = 0; y < altura; y++) {
    const filtro = bruto[y * (linha + 1)];
    for (let x = 0; x < linha; x++) {
      const i = y * linha + x;
      const a = x >= canais ? pixels[i - canais] : 0;
      const b = y ? pixels[i - linha] : 0;
      const c = y && x >= canais ? pixels[i - linha - canais] : 0;
      pixels[i] = (bruto[y * (linha + 1) + 1 + x] + prever(filtro, a, b, c)) & 255;
    }
  }
  return { pixels, canais };
}

function prever(filtro, a, b, c) {
  if (filtro === 1) return a;
  if (filtro === 2) return b;
  if (filtro === 3) return (a + b) >> 1;
  if (filtro !== 4) return 0;
  const q = a + b - c;
  const [pa, pb, pc] = [Math.abs(q - a), Math.abs(q - b), Math.abs(q - c)];
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

function contar(codigo, [r, g, b]) {
  const { pixels, canais } = decodificar(arquivos.get(codigo));
  let total = 0;
  for (let i = 0; i < pixels.length; i += canais) {
    if (pixels[i] === r && pixels[i + 1] === g && pixels[i + 2] === b) total++;
  }
  return total;
}

describe('capturas do protótipo F28', () => {
  it('should have one capture per frame when the inventory lists 93 frames', () => {
    assert.equal(FRAMES.length, 93);
    assert.deepEqual(FRAMES.filter((codigo) => !arquivos.has(codigo)), []);
    assert.equal(arquivos.size, FRAMES.length);
  });

  it('should paint exact petro #1E3A3F when any frame is captured', () => {
    assert.deepEqual(FRAMES.filter((codigo) => contar(codigo, PETRO) === 0), []);
  });

  it('should paint exact primary #B5453D when the frame has a primary action', () => {
    assert.deepEqual(COM_ACAO_PRIMARIA.filter((codigo) => contar(codigo, PRIMARY) < 1000), []);
  });

  // primary sobre petro dá 2,2:1; a aba ativa usa um tom mais claro.
  it('should paint the active tab with #EE8279 when the bottom bar is shown', () => {
    assert.ok(contar('O1', [0xee, 0x82, 0x79]) > 0);
  });

  it('should not paint primary when the frame only shows loading', () => {
    for (const codigo of ['O3', 'D2', 'N8', 'P4']) assert.equal(contar(codigo, PRIMARY), 0, codigo);
  });
});

describe('textos vistos nas capturas', () => {
  const textos = dicionario
    .split('\n')
    .filter((linha) => linha.startsWith('| `'))
    .map((linha) => linha.split('|')[2].trim());

  it('should have an i18n key when the payment summary shows the parcel status', {
    todo: 'P6, P15 e P20 mostram "Atrasada", "Pendente" e "Parcial" sem chave',
  }, () => {
    assert.deepEqual(['Atrasada', 'Pendente', 'Parcial'].filter((t) => !textos.includes(t)), []);
  });

  it('should label PIX as the PRD premise 9 does when the payment methods are listed', {
    todo: 'O PRD pede "PIX"; P6 e o dicionário usam "Pix"',
  }, () => {
    assert.ok(textos.includes('PIX'));
  });
});
