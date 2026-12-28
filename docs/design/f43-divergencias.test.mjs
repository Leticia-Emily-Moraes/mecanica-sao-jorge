import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const aqui = (caminho) => new URL(caminho, import.meta.url);
const ler = (caminho) => readFileSync(aqui(caminho), 'utf8');
const doc = ler('./F43-divergencias-f29.md');
const app = '../../apps/mobile/src/';

test('as capturas do app citadas como evidência existem', () => {
  const capturas = [
    'parcelas', 'parcelas-vazio', 'parc-carregando', 'parc-erro', 'lancamentos', 'lanc-vazio',
    'lanc-carregando', 'lanc-erro', 'detalhe', 'pag-invalido', 'pag-excede',
  ];
  for (const nome of capturas) {
    assert.ok(existsSync(aqui(`./F43-capturas-qa/${nome}.png`)), nome);
  }
});

test('todo frame citado tem captura do F29', () => {
  const frames = new Set(doc.match(/\bF[PRLDM]\d\b/g));
  assert.ok(frames.size > 20);
  for (const frame of frames) {
    assert.ok(existsSync(aqui(`./f43-capturas/${frame.toLowerCase()}.png`)), frame);
  }
});

test('toda linha de tabela tem um destino', () => {
  const linhas = doc.split('\n').filter((linha) => /^\| [GPRLD]\d+ \|/.test(linha));
  assert.ok(linhas.length >= 40);
  for (const linha of linhas) {
    const destino = linha.split('|').at(-2).trim();
    assert.match(destino, /^(A|B|C)\b|^sem divergência$/, linha);
  }
});

test('os textos do app citados continuam no código', () => {
  const textos = ler(`${app}i18n/finance-strings.ts`);
  for (const texto of [
    'Pagamento da OS #{numero}',
    'Ainda não há lançamentos.',
    'Data final não pode ser anterior à inicial',
    'Nenhuma parcela neste filtro',
    'Abrir ordem de serviço {numero}',
  ]) {
    assert.ok(textos.includes(texto), texto);
  }
  const inicio = ler(`${app}i18n/payments-strings.ts`).split('\n');
  assert.match(inicio[18], /'Atrasada'/);
});

test('o contrato citado na lista vigente confere com os controllers', () => {
  const pasta = '../../apps/api/src/main/java/br/com/mecanicasaojorge/api/controller/';
  assert.match(ler(`${pasta}FinanceiroController.java`), /@PostMapping/);
  assert.ok(!ler(`${pasta}ParcelaController.java`).includes('"/{id}"'));
});

test('a lista vigente liga os 32 frames e dá destino a cada linha', () => {
  const atual = ler('./F43-divergencias-atual.md');
  const nos = new Set(
    [...atual.matchAll(/\[F[PRLMD]\d\]\([^)]*node-id=(\d+-\d+)\)/g)].map((m) => m[1]),
  );
  assert.equal(nos.size, 32);
  const linhas = atual.split('\n').filter((linha) => /^\| [GPRLDNE]\d+ \|/.test(linha));
  assert.ok(linhas.length >= 30);
  for (const linha of linhas) {
    assert.match(linha.split('|').at(-2).trim(), /^[ACDFV]$/, linha);
  }
});

test('a decisão de contraste do exemplo em campo com erro passa em AA', () => {
  const atual = ler('./F43-divergencias-atual.md');
  for (const trecho of ['color/text/placeholderError', '#66625E', '#F6E7E5', '#6E6A66']) {
    assert.ok(atual.includes(trecho), trecho);
  }
  const luminancia = (hex) => {
    const [r, g, b] = [1, 3, 5].map((inicio) => {
      const canal = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
      return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const razao = (texto) => (luminancia('#F6E7E5') + 0.05) / (luminancia(texto) + 0.05);
  assert.ok(razao('#66625E') >= 4.5);
  assert.ok(razao('#6E6A66') < 4.5);
});
