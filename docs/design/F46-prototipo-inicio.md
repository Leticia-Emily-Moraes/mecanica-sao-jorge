# F46 — Protótipo do Início: estados e fluxo de vagas

Situação: **aguardando aprovação** (registro na seção 10). Autor: ESQUADRO, 2026-12-24; ajustes da revisão em 2026-12-25 (seções 12 e 13; a 13 é a mais recente).

## 1. Arquivo

[`FPdB8RymAnN81pbKfizdzE`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9123), página `20:2132` "02 — Alta fidelidade", seção `373:9123` "F46 — Início: estados e fluxo de vagas (aguardando aprovação)" (x 30200, y 0, 4058 × 5900, 39 filhos).

Alterações fora da seção:

- 7 pontos de partida acrescentados à página (os 40 anteriores foram mantidos).
- Frame de origem `276:4987`, a pedido da revisão: parcelas reordenadas para 05/11, 15/11, 20/11, 12/12; "Sem veículo" trocado por "Livre", com o selo "Livre" oculto para não repetir; frame renomeado para "Início — Menu principal (origem; para o app use F46-A1)".

Nenhum outro frame ou componente anterior à F46 foi alterado.

## 2. O que foi lido

| Nó | Conteúdo |
|---|---|
| `276:4987` | "Início — Menu principal", 362 × 819. Cabeçalho `276:4988` (componente `20:1079`, botão Perfil 36 × 36). Conteúdo 360 × 699, padding 24/16, espaço 24. Garagem 328 × 254, espaço 10. Cartão de vaga 328 × 62, padding 12, espaço 10, raio 8. Pagamentos 328 × 373, resumo 328 × 112, linha 298 × 52. Barra inferior 360 × 62, 5 itens de 72 × 62 |
| `62:1558` / `62:1563` | C01, lista de clientes |
| `198:4358` | Diálogo |
| `174:3037` | Botões: primário `174:3027`, secundário `174:3029`, desabilitado `174:3031`, carregando `174:3033` |
| `174:3064`, `174:3069`, `174:3079` | Avisos de erro, sucesso e atenção |
| `20:1102`, `20:1340` | Barra de abas existente: 4 itens, sem foco e sem indisponível |

Na primeira leitura, o `276:4987` mostrava as parcelas na ordem 05/11, 12/12, 20/11, 15/11. A ordem da D4 (05/11, 15/11, 20/11, 12/12) vale agora nos frames da F46 e no próprio `276:4987`.

### Tokens

| Uso | Variável | Valor |
|---|---|---|
| Petróleo (texto, barra, botão, ícone da aba selecionada) | `color/cyan/18` (`1:13`) | `#1E3A3F` |
| Pílula da aba selecionada | variável branca `1:4` | `#FFFFFF` |
| Texto secundário | `color/grey/42` | `#6E6A66` |
| Borda suave | `color/orange/87` | `#E2DEDA` |
| Fundo | `color/grey/96` | `#F7F5F2` |
| Erro | `color/red/47`, `color/red/41` | `#B5453D`, `#8C4A44` |
| Atenção | `color/orange/36` | `#8A6A2F` |
| Ícone inativo | `color/grey/70` (`10:52`) | `#B7B2AC` |
| Avatar do C01 | `color/cyan/28` | `#33575D` |
| Borda de campo | `color/border/default` (`89:717`) | `#8C8780` |
| Superfície neutra | `color/surface/neutral` | `#EDE9E4` |
| Esqueleto | `color/surface/skeleton` | `#F1F5F9` |

Tipografia: Barlow Condensed SemiBold (cabeçalho 21, seção 24, diálogo 20); Inter (corpo 14 e 12, valores 20 semibold).

## 3. Frames

### Estados

| Código | Estado | Nó |
|---|---|---|
| A1 | Preenchido | `373:9124` |
| A2 | Garagem carregando | `373:9237` |
| A3 | Garagem vazia (3 livres) | `373:9361` |
| A4 | Garagem com erro | `373:9490` |
| A5 | Pagamentos carregando | `373:9608` |
| A6 | Pagamentos vazio | `373:9735` |
| A7 | Pagamentos com erro | `373:9851` |
| A8 | Tudo vazio | `373:9969` |
| A9 | Tudo carregando | `373:10101` |

| Seção | Preenchido | Carregando | Vazio | Erro |
|---|---|---|---|---|
| Garagem | A1 | A2 | A3 | A4 |
| Pagamentos | A1 | A5 | A6 | A7 |

O erro de uma seção não bloqueia a outra. Sucesso aparece como aviso em O5 e R3.

Vaga sem veículo mostra "Livre" (decisão do Product Owner), sem o selo ao lado. Vaga ocupada mostra o tempo ao lado do número ("Vaga 01 · há 2 h", "Vaga 02 · agora", "Vaga 03 · há 1 dia").

### Ocupar

| Código | Situação | Nó |
|---|---|---|
| O1 | Escolher cliente (cópia do C01) | `375:9293` |
| O2 | Escolher veículo | `375:9357` |
| O2s | Cliente sem veículo | `375:9441` |
| O2v | Veículo já está em outra vaga | `375:9471` |
| O3 | Confirmar | `375:9504` |
| O4 | Salvando | `375:9534` |
| O5 | Sucesso | `375:9598` |
| O6 | Falha ao salvar | `375:9568` |
| O7 | Outra pessoa ocupou a vaga | `375:9718` |
| O3f, O4f | Cópias para o roteiro de falha | `377:10240`, `377:10264` |
| O3c, O4c | Cópias para o roteiro de conflito | `377:10288`, `377:10312` |

### Liberar

| Código | Situação | Nó |
|---|---|---|
| R1 | Confirmar | `375:9838` |
| R2 | Salvando | `375:9947` |
| R3 | Sucesso | `375:10169` |
| R4 | Falha | `375:10060` |
| R1f, R2f | Cópias para o roteiro de falha | `377:10336`, `377:10439` |

O2s ([abrir](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=375-9441)) tem três botões de 328 × 50, nesta ordem: "Adicionar veículo" (`391:10531`, primário `174:3027`), "Escolher outro cliente" (`375:9469`, agora secundário) e "Cancelar" (`375:9462`). Não há botão de confirmar. Texto da tela: "Marcos Lima não tem veículo cadastrado." e "Só é possível ocupar a vaga com um veículo já cadastrado. Adicione um veículo ou escolha outro cliente."

### Lista longa, barra de abas e anotações

| Código | Conteúdo | Nó |
|---|---|---|
| L1 | Topo, 45 parcelas, rolável | `376:9601` |
| L2 | Carregando a próxima página | `376:9843` |
| L3 | Erro na próxima página, parcelas mantidas | `376:10190` |
| L4 | Próxima página carregada | `376:10559` |
| T1 | Barra de abas: selecionado, foco, indisponível | `376:10994` |
| N1 | Ordem de foco | `378:9896` |
| N2 | Nomes acessíveis | `378:9899` |
| N3 | Anúncios do leitor de tela | `378:9902` |
| N4 | Contraste, toque e largura | `378:9905` |

Componentes novos: `376:10993` "F46 / Item da tab bar" (Padrão `376:10959`, Selecionado `376:10970`, Foco `376:10976`, Indisponível `376:10986`; propriedades "Rótulo" e "Ícone") e `376:10955` "F46 / Ícone · Início". Justificativa: `20:1102` e `20:1340` têm 4 itens e não cobrem foco nem indisponível, e a F46 pede 5 itens. As 21 barras dos frames de tela são montadas com 5 instâncias de `376:10993` cada. O restante reaproveita C01, botões, diálogo e avisos.

## 4. Fluxo e roteiros no modo Present

**O modo Present não foi percorrido: o servidor MCP do Figma não o aciona e não há navegador nesta sessão.** O que está abaixo foi conferido lendo as ligações de cada frame pela API do Figma. Isso mostra que o destino existe e está certo, mas não substitui o clique de uma pessoa.

| Ponto de partida | Nó inicial | Caminho |
|---|---|---|
| F46 1 · Ocupar e liberar | `373:9124` | A1 → O1 → O2 → O3 → O4 → O5; reiniciar; A1 → R1 → R2 → R3 |
| F46 2 · Ocupar: falha ao salvar | `377:10240` | O3f → O4f → O6 → tentar de novo ou cancelar |
| F46 3 · Ocupar: vaga tomada por outra pessoa | `377:10288` | O3c → O4c → O7 |
| F46 4 · Liberar: falha | `377:10336` | R1f → R2f → R4 → tentar de novo ou cancelar |
| F46 5 · Garagem: erro e tentar novamente | `373:9490` | A4 → A2 → A1 |
| F46 6 · Pagamentos: erro e tentar novamente | `373:9851` | A7 → A5 → A1 |
| F46 7 · Lista longa | `376:9601` | L1 → L2 → L3 → L4 |

No roteiro 1, tocar em Marcos Lima leva a O2s e tocar no Civic leva a O2v. No A7, as vagas 01 e 02 levam a R1 e O1. Sem clique: cartões de Fernanda e José, Vaga 03, Perfil, abas, e os frames estáticos A3, A6, A8, A9 e T1. O5, O7, R3 e L4 são fins de roteiro. O protótipo sempre volta para A1, mesmo quando o fluxo começou no A7.

### Cancelar e voltar

| Onde | Resultado lido nas ligações |
|---|---|
| Cancelar em O1, O2, O2s, O2v, O3, O3f, O3c e O6 | A1 (Vaga 02 livre) |
| Cancelar em R1, R1f e R4 | A1 (Vaga 01 ocupada) |
| Cancelar em O4, O4f, O4c, R2 e R2f | Desativado durante o envio, sem ligação |
| Voltar em O1 | A1 |
| Voltar em O2, O2s e O2v | O1 |
| Tentar novamente em O6 e R4 | O4 e R2 |

### Cliente sem veículo (O2s)

| De | Toque | Destino |
|---|---|---|
| O2s | "Adicionar veículo" | Cadastro de veículo do cliente escolhido, tela existente, desenhada em `106:2334` (F26) |
| O2s | "Escolher outro cliente" | O1 |
| O2s | Voltar | O1 |
| O2s | "Cancelar" | A1 |

**A tela já existe.** É da F35: rota `/clientes/[clienteId]/veiculos/novo`, em `apps/mobile/src/screens/vehicle-create/vehicle-create-screen.tsx`. A F46 não a redesenha.

**O retorno à escolha de veículo ainda não existe.** Hoje, ao salvar, a tela volta ao detalhe do cliente. Quem deve entregar o retorno é a **F53**. Comportamento proposto, a confirmar com o Product Owner:

- salvou: volta para a escolha de veículo (O2) do mesmo cliente e da mesma vaga, com o veículo novo na lista, sem seleção automática; a confirmação continua obrigatória;
- voltou sem salvar: volta para O2s;
- o cliente é o da rota; o formulário não deixa trocá-lo.

Limitação do protótipo: `106:2334` é o frame F26-N1, de uma seção ainda "aguardando aprovação". Mostra o cliente fictício "Teodoro Lemos", não Marcos Lima, e suas ligações seguem o fluxo da F26. No Present, o toque sai do fluxo da F46; reinicie para continuar.

Percurso automático das ligações a partir dos 7 pontos de partida (25/12): nenhuma ligação quebrada; a única saída da seção é O2s → `106:2334`.

## 5. Hierarquia da informação

1. Garagem: contagem de ocupadas, depois as vagas 01 a 03 (número, tempo, veículo, situação).
2. Pagamentos pendentes: quantidade, total a receber e em atraso, depois as parcelas por vencimento, da mais antiga para a mais nova (cliente, OS, vencimento, valor, situação).
3. Barra de abas fixa.

O total vem de `GET /api/v1/parcelas/resumo` (F52), não da soma das páginas. Se o resumo ou a lista falhar, a seção mostra um único erro.

## 6. Responsivo

Desenhado em 360: cartões ocupam a largura, margem de 16, o Início é uma lista única rolável e, com fonte ampliada, os cartões crescem em altura. **768 e 1280 ficam fora da F46.** Proposta para uma feature futura, ainda sem desenho: centralizar o conteúdo com largura máxima e manter a mesma ordem. Quem decide é o Product Owner.

## 7. Textos novos

Chaves propostas para `apps/mobile/src/i18n/strings.ts`; ainda não existem no código.

| Chave | Texto |
|---|---|
| `inicio.garagem.carregando` | Carregando vagas… |
| `inicio.garagem.erroTitulo` | Não foi possível carregar as vagas |
| `inicio.garagem.livre` | Livre |
| `inicio.garagem.vagaComTempo` | Vaga {numero} · {tempo} |
| `inicio.garagem.tentarNovamenteRotulo` | Tentar novamente, carregar as vagas |
| `inicio.pagamentos.carregando` | Carregando pagamentos… |
| `inicio.pagamentos.erroTitulo` | Não foi possível carregar os pagamentos |
| `inicio.pagamentos.vazioTitulo` | Não há valores pendentes |
| `inicio.pagamentos.vazioTexto` | Quando houver parcelas a receber, elas aparecem aqui. |
| `inicio.pagamentos.carregandoMais` | Carregando mais parcelas… |
| `inicio.pagamentos.erroMais` | Não foi possível carregar mais parcelas. |
| `inicio.pagamentos.tentarNovamenteRotulo` | Tentar novamente, carregar os pagamentos |
| `inicio.pagamentos.tentarMaisRotulo` | Tentar novamente, carregar mais parcelas |
| `inicio.erro.internet` | Verifique a internet da oficina e tente de novo. |
| `vaga.ocupar.titulo` | Ocupar a Vaga {numero}? |
| `vaga.ocupar.instrucaoCliente` | Escolha o cliente que vai ocupar a Vaga {numero}. |
| `vaga.ocupar.semVeiculo` | Só é possível ocupar a vaga com um veículo já cadastrado. Adicione um veículo ou escolha outro cliente. |
| `vaga.ocupar.adicionarVeiculo` | Adicionar veículo |
| `vaga.ocupar.adicionarVeiculoRotulo` | Adicionar veículo para {cliente} |
| `vaga.ocupar.veiculoEmOutraVaga` | O {veiculo} já está na Vaga {numero}. |
| `vaga.ocupar.erro` | Não foi possível ocupar a vaga |
| `vaga.ocupar.conflito` | Outra pessoa ocupou a Vaga {numero} antes. |
| `vaga.ocupar.sucesso` | Vaga {numero} ocupada pelo {veiculo}. |
| `vaga.ocupar.tentarNovamenteRotulo` | Tentar novamente, ocupar a Vaga {numero} |
| `vaga.liberar.titulo` | Liberar a Vaga {numero}? |
| `vaga.liberar.texto` | O {veiculo} sai da vaga. A ordem de serviço não muda. |
| `vaga.liberar.erro` | Não foi possível liberar a vaga |
| `vaga.liberar.sucesso` | Vaga {numero} liberada. |
| `vaga.liberar.tentarNovamenteRotulo` | Tentar novamente, liberar a Vaga {numero} |

Valores e datas no app: `Intl` em `pt-BR`. O `{tempo}` sai de `Intl.RelativeTimeFormat` (no Node: estilo curto "há 2 h", "há 1 dia"; longo para o leitor de tela, "há 2 horas"; `numeric: 'auto'` dá "agora"). **Não verifiquei se o Hermes do React Native oferece `Intl.RelativeTimeFormat`**; se não oferecer, o app precisa de chaves próprias.

## 8. Acessibilidade

Ordem de foco, nomes acessíveis e anúncios estão anotados em N1 a N3. Resumo: o diálogo recebe o foco no título, prende o foco e o devolve ao cartão da vaga; erros são anunciados com prioridade; mudanças de vaga e carregamento, sem mover o foco. Cor nunca é o único sinal: a situação aparece escrita, a aba selecionada tem pílula e peso, o foco tem anel e a indisponível tem risco no ícone. Nada disso foi testado com leitor de tela ou teclado: são anotações de desenho.

### Anotações de N1 a N3 (cópia do arquivo, 25/12)

N1, ordem de foco:

```text
Início: 1 título "Início"; 2 "Perfil"; 3 "Garagem"; 4 "2 de 3 vagas ocupadas";
  5 a 7 vagas 01, 02 e 03; 8 "Pagamentos pendentes"; 9 quantidade; 10 resumo;
  11 parcelas, na ordem da lista; 12 rodapé da lista ou "Tentar novamente";
  13 a 17 abas Início, Ordens, Clientes, Catálogo, Financeiro.
Seção com erro: título → mensagem → "Tentar novamente".
Escolher cliente e veículo: Voltar → título → instrução → busca (só cliente) → cartões → aviso → botões.
Cliente sem veículo: Voltar → título → mensagem → "Adicionar veículo" → "Escolher outro cliente" → "Cancelar".
  Na volta do cadastro com veículo salvo, o foco vai para o título "Selecionar veículo";
  sem salvar, volta para "Adicionar veículo".
Depois de salvar ou cancelar a ocupação, o foco volta para o cartão da vaga de origem.
Diálogo: foco no título ao abrir, preso (título → mensagem → ação principal → Cancelar) e devolvido
  à vaga. O voltar do Android equivale a Cancelar; durante o envio não fecha.
```

N2, nomes acessíveis:

```text
Cabeçalho: "Perfil" e "Voltar", botões.
Vaga ocupada (um só elemento, botão): "Vaga 01, ocupada há 2 horas, Civic, placa ABC1D23. Liberar."
Vaga livre: "Vaga 02, livre. Ocupar."  Barra de ocupação: fora do leitor de tela.
Resumo: "Total a receber, 3.190 reais. Em atraso, 920 reais, já incluído no total."
Parcela: "Fernanda Souza, ordem de serviço 141, vence em 5 de novembro, 920 reais, atrasado."
  Parcelada acrescenta "parcela 2 de 2".
"Tentar novamente, carregar as vagas | carregar os pagamentos | carregar mais parcelas |
  ocupar a Vaga 02 | liberar a Vaga 01".
Busca: "Buscar cliente por nome, telefone ou documento", campo de edição.
Cliente: "Roberto Alves, 2 veículos, botão".
Veículo: "Chevrolet Onix, placa RBA2C45, disponível, botão"; "Honda Civic, placa ABC1D23, na Vaga 01, botão".
Botões: "Ocupar vaga", "Liberar vaga", "Cancelar", "Escolher outro cliente",
  "Adicionar veículo para Marcos Lima" (abre o cadastro; não ocupa a vaga).
  Salvando: "Ocupando" ou "Liberando"; "Cancelar" desativado.
Abas: "Início, aba, selecionada, 1 de 5" até "Financeiro, aba, 5 de 5"; indisponível acrescenta "indisponível".
Esqueletos, ícones e fundo do diálogo: fora do leitor de tela.
```

N3, anúncios:

```text
Sem mover o foco (polite): "Carregando vagas"; "Carregando pagamentos"; "Não há valores pendentes";
  "Vaga 02 ocupada pelo Onix, placa RBA2C45. 3 de 3 vagas ocupadas.";
  "Vaga 01 liberada. 1 de 3 vagas ocupadas."; "Ocupando"; "Liberando";
  "O Civic, placa ABC1D23, já está na Vaga 01."; "Carregando mais parcelas";
  "Veículo cadastrado." (ao voltar do cadastro).
Com prioridade (assertive): "Não foi possível carregar as vagas. Verifique a internet da oficina e tente de novo.";
  "Não foi possível carregar os pagamentos. Verifique a internet da oficina e tente de novo.";
  "Não foi possível ocupar a vaga. A Vaga 02 continua livre.";
  "Não foi possível liberar a vaga. A Vaga 01 continua ocupada.";
  "Outra pessoa ocupou a Vaga 02 antes."; "Não foi possível carregar mais parcelas."
```

### Contraste (calculado pela fórmula da WCAG)

| Par | Frente | Fundo | Razão | Mínimo |
|---|---|---|---|---|
| Texto na barra petróleo | `#FFFFFF` | `#1E3A3F` | 12.12 | 4.5 |
| Pílula da aba selecionada sobre a barra | `#FFFFFF` | `#1E3A3F` | 12.12 | 3.0 |
| Ícone da aba selecionada sobre a pílula | `#1E3A3F` | `#FFFFFF` | 12.12 | 3.0 |
| Texto sobre fundo | `#1E3A3F` | `#F7F5F2` | 11.14 | 4.5 |
| Texto sobre superfície neutra | `#1E3A3F` | `#EDE9E4` | 10.03 | 4.5 |
| Texto secundário sobre cartão | `#6E6A66` | `#FFFFFF` | 5.36 | 4.5 |
| Texto secundário sobre fundo | `#6E6A66` | `#F7F5F2` | 4.93 | 4.5 |
| Atrasado | `#8C4A44` | `#FFFFFF` | 6.61 | 4.5 |
| Parcial | `#8A6A2F` | `#FFFFFF` | 5.02 | 4.5 |
| Aba inativa | `#B7B2AC` | `#1E3A3F` | 5.76 | 4.5 |
| Avatar do C01 | `#FFFFFF` | `#33575D` | 7.89 | 4.5 |
| Texto sobre erro | `#FFFFFF` | `#B5453D` | 5.41 | 4.5 |
| Barra de ocupação livre | `#8C8780` | `#F7F5F2` | 3.28 | 3.0 |
| Borda da busca | `#8C8780` | `#F7F5F2` | 3.28 | 3.0 |

"Cancelar" desabilitado mede 4,01:1 (`#6E6A66` sobre `#E2DEDA`); controle inativo é isento. A seta dos cartões do C01 mede 2,50:1 (`#A8A39D` sobre branco): enfeite, o cartão inteiro é o botão; o componente aprovado não foi alterado.

Medição de 25/12 pela API do Figma (33 frames, 975 textos visíveis): o menor contraste de texto em controle ativo é 4,93:1. Abaixo de 4,5:1 só há texto de controle inativo: "Cancelar" desativado (4,01:1) e o "Cancelar" do fundo escurecido atrás do diálogo (3,79:1), que não responde ao toque.

### Alvos de toque

Perfil e Voltar medem 44 × 44 na área de toque do protótipo (32 áreas; o ícone continua 36 × 36). Demais alvos com ligação: vaga 328 × 62, cliente 328 × 66, veículo 328 × 62, botão 328 × 50 e 268 × 50, "Tentar novamente" 298 × 50, rodapé da lista 328 × 44. Sem ligação no protótipo, medidos no desenho: busca 328 × 46, aba 72 × 62.

## 9. Dados pessoais e premissas

O protótipo usa só nomes, placas, telefones e valores fictícios; não há tratamento de dado pessoal real. Base legal e retenção ficam para a F48 e a F52. O C01 aprovado mostra telefone; o Início mostra só o nome do cliente.

Premissas (3 vagas; um veículo não ocupa duas) conferidas com o contrato escrito em `docs/product/F46-F51-fluxo-menu-principal.md`. A API não está implementada. Duas lacunas desse contrato:

- O `409` não distingue vaga ocupada de veículo em outra vaga. O app precisa reler `GET /api/v1/vagas`: se o veículo aparecer em outra vaga, mostra "O {veiculo} já está na Vaga {numero}."; se a vaga escolhida estiver com outro veículo, mostra o conflito.
- Não há data de início da ocupação. O tempo na vaga exige um campo como `ocupadaDesde` na resposta, guardado só enquanto a vaga está ocupada e apagado ao liberar.

## 10. Aprovação

| Campo | Registro |
|---|---|
| Quem aprova (papel) | Product Owner |
| Situação | Pendente |
| Data |  |
| Frames aprovados |  |
| Versão nomeada no Figma | Não criada: depende da aprovação. Em 24/12 a ferramenta de salvar versão também foi negada por permissão. Título sugerido: "F46 — protótipo do Início para aprovação" |

## 11. Não verificado e divergências

- O modo Present não foi percorrido (seção 4).
- O retorno do cadastro de veículo à escolha de veículo é proposta para a F53; não está no protótipo nem no código.
- A captura `02-ocupar-O1-O7.png` foi recomposta em 25/12: o frame O2s da captura 08 foi colado sobre o antigo. Não é uma exportação nova dos 9 frames.
- Leitor de tela, teclado e fonte ampliada não foram testados.
- A instrução `figma-use` não pôde ser carregada nesta sessão.
- As capturas são imagens estáticas dos frames, não do modo Present. As versões em cinza foram geradas a partir delas, pela luminância.
- Aba ativa: o `276:4987` usa rótulo branco com pílula escura; a F46 usa pílula branca para atingir 3:1. `identidade-visual.md` diz "primary" e não foi alterado. O `276:4987` continua com a barra antiga.

## 12. Revisão humana de 2026-12-25

| Item | Como ficou |
|---|---|
| C1 | Feito. Capturas de A1 a A9 |
| C2 | Parcial. Present bloqueado. Ligações: A4 → A2 → A1 e A7 → A5 → A1; cada erro tem "Tentar novamente" e a outra seção fica visível. No A7, as vagas passaram a ter ligação |
| C3 | Feito. "Livre" nos frames e no `276:4987`; US-INI-GAR-01 atualizada (F53). A3: 3 vagas livres; A6: sem pendências; A8: os dois |
| C4 | Parcial. Present bloqueado. Ligações até O5, com a Vaga 02 ocupada pelo Onix |
| C5 | Parcial. Present bloqueado. Ligações R1 → R2 → R3 |
| C6 | Parcial. Present bloqueado. Corrigido: o "Cancelar" do diálogo em O3, O6, O3f e O3c não tinha ligação. Resultado na seção 4 |
| C7 | Ajustado: O2s ganhou "Adicionar veículo" (nome acessível "Adicionar veículo para {cliente}", primeiro dos três botões no foco), ligado ao cadastro existente (F35, `106:2334`). "Escolher outro cliente" continua; não há confirmar. Retorno à escolha de veículo: F53 (seção 4). Critério 7 e "Fora do escopo" atualizados no documento de produto |
| C8 | Conferido nas ligações e na captura: O2v cita a Vaga 01 e nada é salvo. Forma de descobrir a vaga registrada na F48 e na F53 |
| C9 | Parcial. Present bloqueado. O3c → O4c → O7: aviso de conflito e Vaga 02 com o Gol da outra pessoa |
| C10 | Parcial. Present bloqueado. O6 e R4 têm "Tentar novamente" e "Cancelar" |
| C11 | Feito. `276:4987` reordenado e marcado como origem |
| C12 | Feito. O indicador é o texto "Carregando mais parcelas…", sem animação |
| C13 | Feito. L3 na captura da lista longa |
| C14 | Feito. Pílula branca (12,12:1), componente novo nas 21 barras, captura em cinza |
| C15 | Feito. Situações escritas, captura em cinza |
| C16 | Feito. Área de 44 × 44 e medidas na seção 8 |
| C17 | N1 e N2 atualizadas, N3 mantida; falta a leitura do revisor |
| C18 | Pendente. Sem aprovação do Product Owner |

## 13. Segunda revisão (25/12, 17:48)

Leituras pela API do Figma, sem alterar o arquivo. **Nenhum roteiro foi clicado no Present**: C2, C4, C5, C6, C9 e C10 continuam parciais até uma pessoa percorrer.

| Item | O que foi conferido | Situação |
|---|---|---|
| C2 | "Tentar novamente": A4 → A2 → A1 e A7 → A5 → A1. Cada frame só tem erro em uma seção; a volta para A1 mostra as duas preenchidas | Parcial: falta o Present (pontos 5 e 6) |
| C4 | A1 → O1 → O2 → O3 → O4 → O5, um toque por linha da tabela abaixo | Parcial: falta o Present |
| C5 | A1 → R1 → R2 → R3 | Parcial: falta o Present |
| C6 | Cada "Cancelar" leva a A1. Desativado em O4 e R2 (QA-06, pergunta ao PO) | Parcial: falta o Present e a decisão |
| C7 | "Adicionar veículo" → `106:2334`; "Escolher outro cliente" → O1. Captura 02 atualizada. Retorno do cadastro: F53, proposta | Falta o PO confirmar |
| C8 | "Cancelar" em O2v → A1 (`373:9124`), com a Vaga 02 "Livre" | Ligação conferida |
| C9 | Ponto de partida 3 → O3c → O4c → O7 (`375:9718`). O7 é o Início com a Vaga 02 ocupada pelo Gol | Parcial: falta o Present |
| C10 | O6 (`375:9568`) e R4 (`375:10060`): "Tentar novamente" → O4 e R2; "Cancelar" → A1. O texto diz que a vaga continua como antes | Parcial: falta o Present |
| C14 | Tabela "Componente de aba" | Inspecionado |
| C16 | Tabela "Alvos medidos": nenhum controle com área efetiva menor que 44 × 44 | Medido |
| C17 | N1 a N3 lidas no Figma: mesmo conteúdo da seção 8, com redação mais completa no arquivo (ver abaixo) | Conferido no texto; sem leitor de tela |
| C18 | Sem aprovação | Pendente |
| QA-10 | A F26 desenha carregando (`109:2402`), vazio (`106:2112`), busca sem resultado (`106:2128`) e erro (`109:2453`) da **lista de clientes**, e carregando e erro do **detalhe do cliente** (`109:2507`, `109:2574`). Não há na F26 tela de escolha de veículo | Não cobre O2. Levar ao PO antes de desenhar |
| QA-11 | Documentos renumerados: resumo F52, Garagem F53, Pagamentos F54 | Feito; o PO confirma que F52 é o resumo |

### Destino de cada toque

| Frame | Toque (nó) | Destino |
|---|---|---|
| A1 | Vaga 02 (`373:9145`) | O1 |
| O1 | Roberto Alves (`375:9299`) | O2 |
| O1 | Marcos Lima (`375:9301`) | O2s |
| O2 | Onix (`375:9419`) | O3 |
| O2 | Civic (`375:9427`) | O2v |
| O2v | Onix (`375:9476`) | O3 |
| O3 | "Ocupar vaga" | O4; após 1,2 s, O5 |
| A1 | Vaga 01 (`373:9137`) | R1 |
| R1 | "Liberar vaga" | R2; após 1,2 s, R3 |

| "Cancelar" em | Nó | Destino |
|---|---|---|
| O1 | `375:9354` | A1 |
| O2 | `375:9368` | A1 |
| O2s | `375:9462` | A1 |
| O2v | `375:9492` | A1 |
| O3 | `375:9525` e o do diálogo | A1 |
| O6 | `375:9589` e o do diálogo | A1 |
| R1 e R4 | o do diálogo | A1 |

### Componente de aba (`376:10993`, todas as variantes 72 × 62)

| Variante | Nó | O que distingue sem cor |
|---|---|---|
| Padrão | `376:10959` | Ícone e rótulo Medium, sem marca |
| Selecionado | `376:10970` | Pílula 40 × 22 preenchida e rótulo Semi Bold |
| Foco | `376:10976` | Anel 68 × 58, traço 2 |
| Indisponível | `376:10986` | Risco de 28 px, traço 2, sobre o ícone |

As 21 barras usam 5 instâncias de 72 × 62, com Início selecionado. As abas não têm ligação.

### Alvos medidos

| Frame | Controle | Largura × altura |
|---|---|---|
| A1, A7 | Cartão de vaga (com ligação) | 328 × 62 |
| O1 | Cartão de cliente | 328 × 66 |
| O1 | Busca | 328 × 46 |
| O2, O2v | Cartão de veículo | 328 × 62 |
| O1, O2, O2s, O2v, O3, O6 | "Cancelar" | 328 × 50 |
| O2s | "Adicionar veículo" e "Escolher outro cliente" | 328 × 50 |
| A4, A7 | "Tentar novamente" | 298 × 50 |
| L3 | "Tentar novamente" | 328 × 50 |
| Diálogos | Ação principal e "Cancelar" | 268 × 50 |
| L1 | Rodapé da lista | 328 × 44 |
| A1 a A9 e demais Inícios | "Perfil" (área) | 44 × 44 |
| O1 a O6 | "Voltar" (área) | 44 × 44 |
| O1, O2, O2s, O2v | Ícone de voltar, também ligado, coberto pela área | 36 × 36 |
| Telas com barra | Aba | 72 × 62 |

### N1 a N3: diferenças entre o arquivo e a cópia

N1 no Figma numera título e vagas item a item e diz "Depois de salvar ou cancelar" (a cópia acrescenta "a ocupação"). N2 no Figma diz "Esqueletos de carregamento" e acrescenta "ocupado" ao estado "Salvando". N3 no Figma acrescenta "(botão ocupado e desativado)". Vale o arquivo.

### Capturas

- [Estados A1 a A9](f46-capturas/01-estados-A1-A9.png) e [em cinza](f46-capturas/01-estados-A1-A9-cinza.png)
- [Ocupar: O1, O2, O2s, O2v, O3, O4, O6, O5, O7](f46-capturas/02-ocupar-O1-O7.png)
- [O2s com "Adicionar veículo"](f46-capturas/08-O2s-adicionar-veiculo.png)
- [Liberar: R1, R2, R3, R4](f46-capturas/03-liberar-R1-R4.png)
- [Lista longa: L1 a L4](f46-capturas/04-lista-longa-L1-L4.png)
- [L2 de perto](f46-capturas/07-L2-carregando-mais.png)
- [Barra de abas](f46-capturas/05-abas-T1.png) e [em cinza](f46-capturas/05-abas-T1-cinza.png)
- [Frame de origem corrigido](f46-capturas/06-origem-276-4987.png)
