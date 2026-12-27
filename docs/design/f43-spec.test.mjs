import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const app = '../../apps/mobile/src/';
const api = '../../apps/api/src/main/java/br/com/mecanicasaojorge/api/';
const spec = read('F43-especificacao-financeiro.md');
const tokens = read(app + 'theme/tokens.ts');
const unique = (list) => [...new Set(list)];

const range = (prefix, total) => Array.from({ length: total }, (_, i) => prefix + (i + 1));
const frames = [...range('FP', 6), ...range('FR', 8), ...range('FL', 7), ...range('FM', 6), ...range('FD', 5)];
const rows = [...spec.matchAll(/^\| (F[PRLMD]\d) \|[^|]*\| \[(\d+):(\d+)\]\((\S+)\) \| <img src="([^"]+)"[^>]* alt="([^"]+)"> \|$/gm)];

test('each of the 32 F29 frames has one row with its own node', () => {
  assert.deepEqual(rows.map((row) => row[1]).sort(), frames.sort());
  assert.equal(unique(rows.map((row) => row[2] + ':' + row[3])).length, 32);
});

test('every link, capture and alt text matches its frame', () => {
  for (const [, frame, major, minor, url, capture, alt] of rows) {
    assert.equal(url, `https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=${major}-${minor}`, frame);
    assert.equal(capture, `f43-capturas/${frame.toLowerCase()}.png`);
    const png = fs.readFileSync(new URL(capture, import.meta.url));
    assert.equal(png.subarray(1, 4).toString(), 'PNG', frame);
    assert.ok(alt.startsWith(frame + ', '), frame);
  }
});

const primitives = Object.fromEntries(
  [...tokens.matchAll(/^ {2}(\w+): '([^']+)',$/gm)].map((m) => [m[1], m[2]]),
);
const colorBlock = tokens.slice(tokens.indexOf('export const color'));
const hexOf = (path) => {
  const [group, name] = path.split('.');
  const body = colorBlock.match(new RegExp(`\\n  ${group}: \\{([\\s\\S]*?)\\n  \\},`));
  const value = body?.[1].match(new RegExp(`\\n    ${name}: primitiveColor\\.(\\w+),`));
  return value ? primitives[value[1]] : undefined;
};

const badgeTokens = ['status.overdue', 'status.partial', 'status.paid', 'status.pending'];

test('cited color tokens exist', () => {
  const cited = unique([...spec.matchAll(/`color\.(\w+\.\w+)`/g)].map((m) => m[1]));
  assert.ok(cited.length > 15);
  assert.deepEqual(cited.filter((path) => !hexOf(path)), []);
});

test('cited spacing, typography, size and radius tokens exist', () => {
  const cited = [...spec.matchAll(/`(spacing|typography|size|radius|layout)\.(\w+)`/g)];
  assert.ok(cited.length > 10);
  for (const [, group, name] of cited) {
    const body = tokens.match(new RegExp(`export const ${group} = \\{([\\s\\S]*?)\\n\\} as const;`));
    assert.match(body[1], new RegExp(`\\n  ${name}:`), `${group}.${name}`);
  }
});

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

test('badge table: primitive, hex and white text contrast are true and reach AA', () => {
  const badges = [...spec.matchAll(/`color\.(status\.\w+)` \| `(\w+)` `(#\w{6})` \| `[\w-]+` \| ([\d,]+) \|/g)];
  assert.deepEqual(badges.map((b) => b[1]).sort(), [...badgeTokens].sort());
  for (const [, token, primitive, hex, ratio] of badges) {
    assert.equal(primitives[primitive], hex, token);
    assert.equal(hexOf(token), hex, token);
    const real = contrast('#FFFFFF', hex);
    assert.ok(real >= 4.5, token);
    assert.equal(real.toFixed(2).replace('.', ','), ratio, token);
  }
});

test('text pairs used by the screens reach 4.5:1', () => {
  const pairs = [
    ['text.primary', 'surface.background'],
    ['text.primary', 'surface.default'],
    ['text.secondary', 'surface.background'],
    ['text.secondary', 'surface.default'],
    ['text.onBrand', 'surface.brand'],
    ['text.onPrimaryAction', 'action.primaryBackground'],
    ['text.errorOnBanner', 'surface.errorTint'],
    ['text.error', 'surface.background'],
  ];
  for (const [fg, bg] of pairs) {
    assert.ok(contrast(hexOf(fg), hexOf(bg)) >= 4.5, `${fg} on ${bg}`);
  }
});

test('text keys are unique and follow fin.componente.texto', () => {
  const keys = [...spec.matchAll(/^\| `([\w.]+)` \| [^|]+ \|$/gm)].map((m) => m[1]);
  assert.ok(keys.length > 90);
  assert.deepEqual(keys.filter((key) => !/^fin\.\w+\.\w+$/.test(key)), []);
  assert.deepEqual(keys.filter((key, i) => keys.indexOf(key) !== i), []);
  const cited = unique([...spec.matchAll(/`(fin\.\w+\.\w+)`/g)].map((m) => m[1]));
  assert.deepEqual(cited.filter((key) => !keys.includes(key) && key !== 'fin.componente.texto'), []);
});

test('API facts written in the spec match the code', () => {
  const finance = read(api + 'controller/FinanceiroController.java');
  assert.doesNotMatch(finance, /@PostMapping/);
  assert.doesNotMatch(finance, /RequestParam[^;{]*\btipo\b/);
  assert.match(finance, /"\/api\/v1\/financeiro"/);
  const payment = read(api + 'controller/ParcelaPagamentoController.java');
  assert.match(payment, /pagamentos/);
  assert.match(read(api + 'dto/LancamentoManualRequest.java'), /255/);
  assert.doesNotMatch(read(api + 'controller/ParcelaController.java'), /@GetMapping\("\/\{id\}"\)/);
});

test('every existing app piece named in the spec is there', () => {
  const files = [
    ...['screen-header', 'segmented-control', 'filter-chips', 'list-card', 'status-badge', 'button',
      'state-view', 'inline-notice', 'inline-alert', 'text-field', 'info-card', 'error-state',
      'not-found-state', 'screen-container', 'empty-card'].map((n) => `components/ui/${n}/${n}.tsx`),
    ...['use-paginated-list', 'use-refresh-on-focus', 'use-route-notice', 'use-form-submit',
      'use-discard-changes-guard', 'use-resource', 'use-announce', 'use-menu-tabs'].map((n) => `hooks/${n}.ts`),
    ...['order-date', 'order-number', 'currency', 'decimal-input'].map((n) => `formatters/${n}.ts`),
  ];
  assert.deepEqual(files.filter((f) => !fs.existsSync(new URL(app + f, import.meta.url))), []);
});

test('badge icons in the spec match the status badge', () => {
  const styles = read(app + 'components/ui/status-badge/status-badge.styles.ts');
  const rows = [...spec.matchAll(/\| `(parcel\w+)` \|[^\n]*\| `([\w-]+-outline|[\w-]+)` \| [\d,]+ \|/g)];
  assert.equal(rows.length, 4);
  for (const [, tone, icon] of rows) {
    assert.ok(styles.includes(`${tone}: { name: '${icon}'`), `${tone} ${icon}`);
  }
});

test('app texts match the spec, and only manual entry and type filter are missing', () => {
  const code = Object.fromEntries(
    [...read(app + 'i18n/finance-strings.ts').matchAll(/'(fin\.\w+\.\w+)':\s*'([^']*)'/g)].map((m) => [m[1], m[2]]),
  );
  const documented = Object.fromEntries(
    [...spec.matchAll(/^\| `(fin\.\w+\.\w+)` \| ([^|]+) \|$/gm)].map((m) => [m[1], m[2]]),
  );
  for (const [key, value] of Object.entries(code)) assert.equal(documented[key], value, key);
  const pending = /^fin\.(manual\.\w+|lancamentos\.(novo|registrado|filtro\w+))$/;
  assert.deepEqual(Object.keys(documented).filter((key) => !(key in code) && !pending.test(key)), []);
});
