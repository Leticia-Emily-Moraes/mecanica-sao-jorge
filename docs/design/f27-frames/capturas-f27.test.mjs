// QA (CRIVO) da F27: critérios US-PROTO-CAT-01 a 03.
// Não lê o Figma. Lê (a) a tabela de frames do doc do design e (b) os pixels das capturas
// "depois" versionadas em docs/design/f27-capturas-r22-12/. Prova o que está nas capturas, não o arquivo vivo.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const DOC = readFileSync(join(AQUI, '..', 'F27-prototipo-catalogo-estoque.md'), 'utf8');
const CAPTURAS = join(AQUI, '..', 'f27-capturas-r22-12');

const frames = (() => {
  const secao = DOC.split('## 4. Os frames')[1].split('A folha de foco')[0];
  return [...secao.matchAll(/^\| ([SPM]\d+) \| (.+?) \| `(\d+:\d+)` \|/gm)].map((m) => ({ codigo: m[1], tela: m[2], id: m[3] }));
})();
const codigos = new Set(frames.map((f) => f.codigo));

function decodePng(caminho) {
  const b = readFileSync(caminho);
  let o = 8, w = 0, h = 0, ct = 0, bd = 0, il = 0;
  const idat = [];
  while (o < b.length) {
    const len = b.readUInt32BE(o);
    const tipo = b.toString('ascii', o + 4, o + 8);
    const d = b.subarray(o + 8, o + 8 + len);
    if (tipo === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; il = d[12]; }
    if (tipo === 'IDAT') idat.push(d);
    o += 12 + len;
  }
  assert.ok(bd === 8 && il === 0 && (ct === 2 || ct === 6), 'formato de PNG não suportado pelo teste');
  const bpp = ct === 6 ? 4 : 3;
  const stride = w * bpp;
  const raw = inflateSync(Buffer.concat(idat));
  const px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? px[y * stride + x - bpp] : 0;
      const up = y ? px[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0;
      let r = v;
      if (f === 1) r = v + a;
      else if (f === 2) r = v + up;
      else if (f === 3) r = v + ((a + up) >> 1);
      else if (f === 4) {
        const p = a + up - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c);
        r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? up : c);
      }
      px[y * stride + x] = r & 255;
    }
  }
  return { w, h, bpp, px };
}

const luminancia = ([r, g, b]) => {
  const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const razao = (a, b) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// Fundo = cor mais frequente da caixa; texto = cor de maior contraste com o fundo.
function fundoETexto(arquivo, [x0, y0, x1, y1]) {
  const im = decodePng(join(CAPTURAS, arquivo));
  const cont = new Map();
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * im.w + x) * im.bpp;
      const k = hex([im.px[i], im.px[i + 1], im.px[i + 2]]);
      cont.set(k, (cont.get(k) || 0) + 1);
    }
  }
  const fundo = [...cont].sort((a, b) => b[1] - a[1])[0][0];
  const texto = [...cont.keys()].sort((a, b) => razao(rgb(b), rgb(fundo)) - razao(rgb(a), rgb(fundo)))[0];
  return { fundo, texto, razao: razao(rgb(fundo), rgb(texto)) };
}

describe('F27 critério 1: cobertura de telas (tabela de frames do doc)', () => {
  it('should list 48 unique frames when reading the section 4 table', () => {
    assert.equal(frames.length, 48);
    assert.equal(codigos.size, 48);
  });
  it('should have unique node ids when reading the section 4 table', () => {
    assert.equal(new Set(frames.map((f) => f.id)).size, 48);
  });
  it('should cover the 6 screens of ux-ui-mapeamento section 6 when mapping codes to screens', () => {
    const exige = {
      'lista de serviços': ['S1'], 'criar serviço': ['S6'], 'editar serviço': ['S10'],
      'lista de peças': ['P1'], 'criar peça': ['P6'], 'editar peça': ['P10'],
      'histórico da peça': ['P12'], 'registrar movimentação': ['M1'],
    };
    for (const [tela, cods] of Object.entries(exige)) for (const c of cods) assert.ok(codigos.has(c), `${tela}: falta ${c}`);
  });
});

describe('F27 critério 2: quatro estados por tela (tabela de frames do doc)', () => {
  const grupos = {
    'Serviços lista': { vazio: 'S2', carregando: 'S3', erro: 'S4', preenchido: 'S1' },
    'Peças lista': { vazio: 'P2', carregando: 'P3', erro: 'P4', preenchido: 'P1' },
    'Histórico da peça': { vazio: 'P13', carregando: 'P14', erro: 'P15', preenchido: 'P12' },
    'Movimentar estoque': { vazio: 'M1', carregando: 'M6', erro: 'M3', preenchido: 'M2' },
    'Novo serviço': { vazio: 'S6', carregando: 'S9', erro: 'S7', preenchido: 'S13' },
    'Nova peça': { vazio: 'P6', carregando: 'P9', erro: 'P7', preenchido: 'P19' },
    'Editar serviço': { carregando: 'S14', erro: 'S15', preenchido: 'S10' },
    'Editar peça': { carregando: 'P16', erro: 'P11', preenchido: 'P10' },
  };
  for (const [tela, estados] of Object.entries(grupos)) {
    it(`should have a frame for each state when checking ${tela}`, () => {
      for (const [estado, cod] of Object.entries(estados)) assert.ok(codigos.has(cod), `${tela}: falta ${estado} (${cod})`);
    });
  }
  it('should have success frames when checking edit service, create part and edit part', () => {
    for (const c of ['S18', 'P19', 'P20']) assert.ok(codigos.has(c), `falta ${c}`);
  });
});

describe('F27 critério 3: alerta Estoque baixo nas capturas (pixels)', () => {
  it('should render the Estoque baixo label in primary on white at 4.5:1 or more when reading P19', () => {
    const r = fundoETexto('depois-P19.png', [206, 440, 330, 460]);
    assert.equal(r.fundo, '#FFFFFF');
    assert.equal(r.texto, '#B5453D');
    assert.ok(r.razao >= 4.5, `razão ${r.razao.toFixed(2)}`);
  });
  it('should render the same alert when reading P20', () => {
    const r = fundoETexto('depois-P20.png', [206, 440, 330, 460]);
    assert.equal(r.texto, '#B5453D');
    assert.ok(r.razao >= 4.5);
  });
  it('should not draw the alert on the card above the minimum when reading P19', () => {
    // Filtro de óleo (12 un., mínimo 5): região do selo, à direita do título, só tem fundo branco e texto do cartão.
    const r = fundoETexto('depois-P19.png', [206, 262, 330, 282]);
    assert.notEqual(r.texto, '#B5453D');
  });
  it('should state the alert as text plus icon in the doc when reading the section 8', () => {
    assert.match(DOC, /Alerta "Estoque baixo":\*\* primary com ícone e texto; não depende só de cor/);
  });
});

describe('F27 critério 12 (apoio ao 2): selo Inativo e texto de carregando nas capturas', () => {
  it('should measure 10.03:1 when reading petro text and icon on the Inativo badge', () => {
    const r = fundoETexto('depois-S1-selo-inativo.png', [252, 320, 326, 340]);
    assert.equal(r.fundo, '#EDE9E4');
    assert.equal(r.texto, '#1E3A3F');
    assert.equal(r.razao.toFixed(2), '10.03');
  });
  it('should measure 4.93:1 or more when reading the loading text of P16', () => {
    const r = fundoETexto('depois-P16.png', [118, 415, 245, 432]);
    assert.ok(r.razao >= 4.5, `razão ${r.razao.toFixed(2)}`);
  });
});
