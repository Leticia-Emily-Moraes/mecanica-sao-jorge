import { mostrarTabBar, tabDoCaminho } from './use-menu-tabs';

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

  it.each(['/inicio', '/perfil', '/clientes-antigos', '/catalogo-antigo', '/'])(
    'should select no tab when the path is %s',
    (caminho) => {
      expect(tabDoCaminho(caminho)).toBeNull();
    },
  );
});
