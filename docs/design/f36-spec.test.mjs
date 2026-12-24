import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const app = '../../apps/mobile/';
const api = '../../apps/api/src/main/java/br/com/mecanicasaojorge/api/';
const spec = read('F36-especificacao-telas.md');
const tokens = read(app + 'src/theme/tokens.ts');
const unique = (list) => [...new Set(list)];

const range = (prefix, total) => Array.from({ length: total }, (_, i) => prefix + (i + 1));
const rows = [...spec.matchAll(/^\| (S\d+|P\d+|M\d+|F27-F) \|.*\[(\d+):(\d+)\]\((\S+)\) \|$/gm)];

test('all 48 screens and the focus sheet have one row each', () => {
  const expected = [...range('S', 18), ...range('P', 20), ...range('M', 10), 'F27-F'];
  assert.deepEqual(rows.map((row) => row[1]).sort(), expected.sort());
  assert.equal(unique(rows.map((row) => row[2] + ':' + row[3])).length, 49);
});

test('every link points to the node written in the row', () => {
  for (const [, frame, major, minor, url] of rows) {
    assert.equal(
      url,
      `https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=${major}-${minor}`,
      frame,
    );
  }
});

const primitives = Object.fromEntries(
  [...tokens.matchAll(/^ {2}(\w+): '([^']+)',$/gm)].map((m) => [m[1], m[2]]),
);
const colorBlock = tokens.slice(tokens.indexOf('export const color'));
const hexOf = (group, name) => {
  const body = colorBlock.match(new RegExp(`\\n  ${group}: \\{([\\s\\S]*?)\\n  \\},`));
  const value = body?.[1].match(new RegExp(`\\n    ${name}: primitiveColor\\.(\\w+),`));
  return value ? primitives[value[1]] : undefined;
};

test('every color token cited exists in tokens.ts', () => {
  const cited = unique([...spec.matchAll(/`color\.(\w+)\.(\w+)`/g)].map((m) => m[1] + '.' + m[2]));
  assert.ok(cited.length > 15);
  assert.deepEqual(cited.filter((path) => !hexOf(...path.split('.'))), []);
});

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [high, low] = [luminance(hexOf(...a.split('.'))), luminance(hexOf(...b.split('.')))]
    .sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

test('text pairs reach 4.5:1 and graphic pairs reach 3:1', () => {
  const text = [
    ['text.primary', 'surface.background'],
    ['text.primary', 'surface.default'],
    ['text.primary', 'surface.neutral'],
    ['text.secondary', 'surface.background'],
    ['text.secondary', 'surface.default'],
    ['text.onBrand', 'surface.brand'],
    ['text.onPrimaryAction', 'action.primaryBackground'],
    ['text.error', 'surface.background'],
    ['text.errorOnBanner', 'surface.errorTint'],
    ['text.onBrandMuted', 'surface.brand'],
    ['text.tabSelected', 'surface.brand'],
    ['feedback.success', 'surface.default'],
  ];
  const graphic = [
    ['border.default', 'surface.default'],
    ['border.default', 'surface.background'],
    ['icon.state', 'surface.neutral'],
  ];
  const failures = [
    ...text.filter(([a, b]) => contrast(a, b) < 4.5),
    ...graphic.filter(([a, b]) => contrast(a, b) < 3),
  ];
  assert.deepEqual(failures, []);
});

test('every icon name exists in Ionicons', () => {
  const glyphs = JSON.parse(
    read(app + 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'),
  );
  const section = spec.split('## 9.')[1].split('## 10.')[0];
  const names = [...section.matchAll(/`([a-z-]+)`/g)].map((m) => m[1]);
  assert.equal(names.length, 9);
  assert.deepEqual(names.filter((name) => !(name in glyphs)), []);
});

test('every reused component exists', () => {
  const section = spec.split('## 10.')[1].split('Novos (nenhum')[0];
  const paths = unique([...section.matchAll(/`(ui\/[a-z-]+|menu\/menu-tab-bar)`/g)].map((m) => m[1]));
  assert.equal(paths.length, 18);
  const missing = paths.filter(
    (path) => !fs.existsSync(new URL(app + 'src/components/' + path, import.meta.url)),
  );
  assert.deepEqual(missing, []);
});

const keys = [...spec.split('## 6.')[1].split('## 7.')[0].matchAll(/^\| ([a-z][\w.]+) \|/gm)]
  .map((m) => m[1]);

test('i18n keys are unique and follow area.component.text', () => {
  assert.equal(unique(keys).length, keys.length);
  assert.deepEqual(keys.filter((key) => key.split('.').length < 3), []);
});

test('every error key sent by the app validators or the API has a text', () => {
  const validators = read(app + 'src/validators/catalog-forms.ts');
  const literal = [...validators.matchAll(/'((?:servico|peca)\.form\.[\w.]+)'/g)].map((m) => m[1]);
  const sources = [
    'dto/ServicoRequest.java',
    'dto/PecaRequest.java',
    'dto/MovimentacaoEstoqueRequest.java',
    'service/MovimentacaoEstoqueService.java',
    'exception/EstoqueInsuficienteException.java',
    'exception/PecaCodigoDuplicadoException.java',
    'exception/ServicoNomeDuplicadoException.java',
  ].map((file) => read(api + file)).join('\n');
  const fromApi = [...sources.matchAll(/"((?:servico|peca|movimentacao)\.form\.[\w.]+)"/g)]
    .map((m) => m[1]);
  assert.deepEqual(unique([...literal, ...fromApi]).filter((key) => !keys.includes(key)), []);
});

test('Q1 still holds: the API requires the estimated time on create and update', () => {
  for (const file of ['dto/ServicoRequest.java', 'dto/ServicoAtualizarRequest.java']) {
    assert.match(read(api + file), /@NotNull\(message = (ServicoRequest\.)?TEMPO_INVALIDO\)/, file);
  }
});
