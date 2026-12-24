/**
 * F42 · Ordens de Serviço. Chaves e textos de docs/design/F28-textos-i18n.md.
 * O que não está lá é texto novo da F42, marcado com "F42".
 */
export const ordersStrings = {
  'os.lista.titulo': 'Ordens de Serviço',
  'os.lista.busca.placeholder': 'Buscar por cliente ou placa',
  'os.lista.busca.rotulo': 'Buscar ordens por cliente ou placa', // F42
  'os.lista.filtro.rotulo': 'Filtrar por status', // F42
  'os.lista.filtro.todas': 'Todas',
  'os.status.aberta.filtro': 'Aberta',
  'os.status.emAnalise.filtro': 'Em análise',
  'os.status.aguardandoPeca.filtro': 'Aguardando peça',
  'os.lista.filtro.emAndamento': 'Em andamento',
  'os.status.finalizada.filtro': 'Finalizada',
  'os.status.entregue.filtro': 'Entregue',
  'os.status.cancelada.filtro': 'Cancelada',
  'os.status.aberta': 'ABERTA',
  'os.status.emAnalise': 'EM ANÁLISE',
  'os.status.aguardandoPeca': 'AGUARDANDO PEÇA',
  'os.status.emAndamento': 'EM ANDAMENTO',
  'os.status.finalizada': 'FINALIZADA',
  'os.status.entregue': 'ENTREGUE',
  'os.status.cancelada': 'CANCELADA',
  'os.cartao.numero': 'OS #{numero}',
  'os.cartao.semPrevisao': 'Sem previsão', // F42
  /** F42: o cartão é lido como um bloco só pelo leitor de tela. */
  'os.cartao.rotulo':
    'OS {numero}, {status}, cliente {cliente}, veículo {modelo} placa {placa}, {previsao}, total {total}',
  'os.cartao.previsao': 'previsão {data}', // F42
  'os.lista.nova': 'Nova OS',
  'os.lista.vazio.titulo': 'Nenhuma ordem de serviço',
  'os.lista.vazio.descricao': 'Abra a primeira OS para acompanhar prazo e valor do serviço.',
  'os.lista.vazio.acao': 'Abrir primeira OS',
  'os.lista.carregando': 'Carregando ordens de serviço…',
  'os.lista.erro.titulo': 'Não foi possível carregar',
  'os.lista.filtro.vazio.descricao': 'Não há ordens com este status no momento.',
  'os.lista.filtro.vazio.aberta': 'Nenhuma OS aberta', // F42
  'os.lista.filtro.vazio.emAnalise': 'Nenhuma OS em análise', // F42
  'os.lista.filtro.vazio.aguardandoPeca': 'Nenhuma OS aguardando peça', // F42
  'os.lista.filtro.vazio.emAndamento': 'Nenhuma OS em andamento',
  'os.lista.filtro.vazio.finalizada': 'Nenhuma OS finalizada', // F42
  'os.lista.filtro.vazio.entregue': 'Nenhuma OS entregue', // F42
  'os.lista.filtro.vazio.titulo': 'Nenhuma OS cancelada',
  'os.lista.filtro.limpar': 'Limpar filtro',
  'os.lista.busca.semResultado.titulo': 'Nenhuma OS para “{termo}”',
  'os.lista.busca.semResultado.descricao': 'Confira o nome do cliente ou a placa digitada.',
  'os.lista.busca.limpar': 'Limpar busca',
  'os.lista.anuncio.total': '{total} ordens de serviço', // F42
  'os.lista.anuncio.uma': '1 ordem de serviço', // F42
  'os.lista.carregarMais': 'Carregar mais', // F42
  'os.lista.carregandoMais': 'Carregando mais ordens…', // F42
  'os.lista.erroCarregarMais': 'Não foi possível carregar mais ordens.', // F42
  'os.lista.erroAtualizar': 'Não foi possível atualizar. A lista pode estar desatualizada.', // F42

  'os.criar.titulo': 'Nova OS',
  'os.criar.cliente.rotulo': 'Cliente *',
  'os.criar.cliente.placeholder': 'Selecione o cliente',
  'os.criar.cliente.busca': 'Buscar cliente por nome', // F42
  'os.criar.cliente.busca.semResultado': 'Nenhum cliente encontrado.', // F42
  'os.criar.cliente.vazio': 'Nenhum cliente cadastrado.', // F42
  'os.criar.cliente.erroBusca': 'Não foi possível buscar os clientes.', // F42
  'os.criar.veiculo.rotulo': 'Veículo *',
  'os.criar.veiculo.placeholder': 'Selecione o veículo',
  'os.criar.veiculo.dependeCliente': 'Escolha o cliente primeiro',
  'os.criar.veiculo.nenhum': 'Nenhum veículo cadastrado',
  'os.criar.veiculo.carregando': 'Carregando veículos…', // F42
  'os.criar.veiculo.erro': 'Não foi possível carregar os veículos.', // F42
  'os.criar.veiculo.opcao': '{placa} · {modelo}', // F42
  'os.criar.seletor.fechar': 'Fechar', // F42
  'os.criar.seletor.selecionado': 'selecionado', // F42
  'os.criar.problema.rotulo': 'Descrição do problema *',
  'os.criar.problema.placeholder': 'Descreva o problema relatado',
  'os.criar.previsao.rotulo': 'Previsão de entrega *',
  'os.criar.previsao.placeholder': 'dd/mm/aaaa',
  'os.criar.aviso.statusInicial':
    'A OS começa com o status Aberta. Você poderá incluir serviços e peças depois.',
  'os.criar.aviso.semVeiculo':
    '{cliente} ainda não tem veículo. Cadastre o veículo para abrir a OS.',
  'os.criar.cadastrarVeiculo': 'Cadastrar veículo',
  'os.criar.abrir': 'Abrir OS',
  'os.criar.cancelar': 'Cancelar',
  'os.criar.abrindo': 'Abrindo OS…',
  'os.criar.erro.resumo.um': 'Corrija 1 campo destacado para abrir a OS.',
  'os.criar.erro.resumo.varios': 'Corrija os {quantidade} campos destacados para abrir a OS.',
  'os.criar.erro.clienteObrigatorio': 'Escolha o cliente.',
  'os.criar.erro.veiculoObrigatorio': 'Escolha o veículo do cliente.',
  'os.criar.erro.problemaObrigatorio': 'Informe a descrição do problema.',
  'os.criar.erro.previsaoObrigatoria': 'Informe a previsão de entrega.',
  'os.criar.erro.previsaoInvalida': 'Informe uma data válida no formato dd/mm/aaaa.', // F42
  'os.criar.erro.previsaoPassada': 'A previsão não pode ser anterior a hoje ({data}).',
  'os.criar.erro.campoRecusado': 'Confira este campo.', // F42
  'os.criar.erro.salvar':
    'Não foi possível abrir a OS. Seus dados foram mantidos. Tente de novo.',
  'os.criar.carregando': 'Carregando clientes e veículos…',
  'os.criar.erro.carregar.titulo': 'Não foi possível carregar clientes e veículos',
  'os.criar.sucesso.mensagem': 'OS #{numero} aberta com sucesso.',
  'os.criar.erro.carregar.voltar': 'Voltar para a lista', // F42

  'app.erro.internet': 'Verifique a internet da oficina e tente de novo.',
  'app.erro.tentarNovamente': 'Tentar novamente',
  'menu.tabbar.ordens.acessivel': 'Ordens',
} as const;
