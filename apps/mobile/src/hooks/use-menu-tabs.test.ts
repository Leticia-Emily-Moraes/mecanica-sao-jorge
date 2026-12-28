import { readdirSync } from 'fs';
import { join } from 'path';

import { mostrarTabBar, tabDoCaminho } from './use-menu-tabs';

const APP = join(__dirname, '..', '..', 'app');

/** Caminho de cada tela do app, como o Expo Router o expõe (sem grupos e sem layouts). */
function caminhosDasTelas(dir: string = APP, base = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    if (entrada.isDirectory()) {
      const trecho = entrada.name.startsWith('(') ? '' : `/${entrada.name}`;
      return caminhosDasTelas(join(dir, entrada.name), `${base}${trecho}`);
    }
    if (!entrada.name.endsWith('.tsx') || entrada.name === '_layout.tsx') {
      return [];
    }
    const nome = entrada.name.replace(/\.tsx$/, '');
    return [nome === 'index' ? base || '/' : `${base}/${nome}`];
  });
}

describe('mostrarTabBar em todas as telas do app', () => {
  it('should show the tab bar only on the 5 tab roots when every route file is checked', () => {
    const comBarra = caminhosDasTelas()
      .map((caminho) => caminho.replace(/\[\w+\]/g, '1'))
      .filter(mostrarTabBar)
      .sort();

    expect(comBarra).toEqual([
      '/catalogo',
      '/clientes',
      '/financeiro',
      '/inicio',
      '/ordens-servico',
    ]);
  });
});

describe('mostrarTabBar', () => {
  it.each(['/inicio', '/ordens-servico', '/clientes', '/catalogo', '/financeiro'])(
    'should show the tab bar on the root screen %s',
    (caminho) => {
      expect(mostrarTabBar(caminho)).toBe(true);
    },
  );

  it.each([
    '/clientes/12',
    '/clientes/novo',
    '/clientes/12/editar',
    '/clientes/veiculos/5',
    '/perfil',
    '/ordens-servico/nova',
    '/ordens-servico/7',
    '/catalogo/servicos/novo',
    '/catalogo/servicos/1/editar',
  ])('should hide the tab bar on %s', (caminho) => {
    expect(mostrarTabBar(caminho)).toBe(false);
  });
});

describe('tabDoCaminho', () => {
  it.each(['/clientes', '/clientes/12', '/clientes/12/veiculos/novo'])(
    'should select Clientes when the path is %s',
    (caminho) => {
      expect(tabDoCaminho(caminho)).toBe('clientes');
    },
  );

  it.each(['/catalogo', '/catalogo/servicos/novo'])(
    'should select Catálogo when the path is %s',
    (caminho) => {
      expect(tabDoCaminho(caminho)).toBe('catalogo');
    },
  );

  it.each(['/financeiro', '/financeiro/parcelas/7/pagamento'])(
    'should select Financeiro when the path is %s',
    (caminho) => {
      expect(tabDoCaminho(caminho)).toBe('financeiro');
    },
  );

  it.each(['/ordens-servico', '/ordens-servico/nova'])(
    'should select Ordens when the path is %s',
    (caminho) => {
      expect(tabDoCaminho(caminho)).toBe('ordens');
    },
  );

  it('should select Início when the path is /inicio', () => {
    expect(tabDoCaminho('/inicio')).toBe('inicio');
  });

  it.each(['/perfil', '/clientes-antigos', '/catalogo-antigo', '/inicio-antigo', '/'])(
    'should select no tab when the path is %s',
    (caminho) => {
      expect(tabDoCaminho(caminho)).toBeNull();
    },
  );
});
