# F46 — Protótipo do Início: estados e fluxo de vagas

Situação: **aguardando aprovação** (registro na seção 10). Autor: ESQUADRO, 2026-12-24.

## 1. Arquivo

[`FPdB8RymAnN81pbKfizdzE`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9123), página `20:2132` "02 — Alta fidelidade", seção `373:9123` "F46 — Início: estados e fluxo de vagas (aguardando aprovação)" (x 30200, y 0, 4058 × 5900, 39 filhos). Fora da seção, a única mudança foi acrescentar 7 pontos de partida à página (os 40 anteriores foram mantidos). Nenhum frame ou componente existente foi alterado.

## 2. O que foi lido

| Nó | Conteúdo |
|---|---|
| `276:4987` | "Início — Menu principal", 362 × 819. Cabeçalho `276:4988` (componente `20:1079`, botão Perfil 36 × 36). Conteúdo 360 × 699, padding 24/16, espaço 24. Garagem 328 × 254, espaço 10. Cartão de vaga 328 × 62, padding 12, espaço 10, raio 8. Pagamentos 328 × 373, resumo 328 × 112, linha 298 × 52. Barra inferior 360 × 62, 5 itens de 72 × 62 |
| `62:1558` / `62:1563` | C01, lista de clientes |
| `198:4358` | Diálogo |
| `174:3037` | Botões: primário `174:3027`, secundário `174:3029`, desabilitado `174:3031`, carregando `174:3033` |
| `174:3064`, `174:3069`, `174:3079` | Avisos de erro, sucesso e atenção |
| `20:1102`, `20:1340` | Barra de abas existente: 4 itens, sem foco e sem indisponível |

No `276:4987` as parcelas estavam na ordem 05/11, 12/12, 20/11, 15/11. Os frames da F46 usam a ordem da D4: 05/11, 15/11, 20/11, 12/12.

### Tokens

| Uso | Variável | Valor |
|---|---|---|
| Petróleo (texto, barra, botão) | `color/cyan/18` | `#1E3A3F` |
| Texto secundário | `color/grey/42` | `#6E6A66` |
| Borda suave | `color/orange/87` | `#E2DEDA` |
| Fundo | `color/grey/96` | `#F7F5F2` |
| Erro | `color/red/47`, `color/red/41` | `#B5453D`, `#8C4A44` |
| Atenção | `color/orange/36` | `#8A6A2F` |
| Ícone inativo | `color/grey/70` (`10:52`) | `#B7B2AC` |
| Pílula / apoio | `color/cyan/28` | `#33575D` |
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

Componentes novos: `376:10993` "F46 / Item da tab bar" (Padrão `376:10959`, Selecionado `376:10970`, Foco `376:10976`, Indisponível `376:10986`; propriedades "Rótulo" e "Ícone") e `376:10955` "F46 / Ícone · Início". Justificativa: `20:1102` e `20:1340` têm 4 itens e não cobrem foco nem indisponível, e a F46 pede 5 itens. O restante reaproveita C01, botões, diálogo e avisos.

## 4. Fluxo e roteiros no modo Present

| Ponto de partida | Nó inicial | Caminho |
|---|---|---|
| F46 1 · Ocupar e liberar | `373:9124` | A1 → O1 → O2 → O3 → O4 → O5; A1 → R1 → R2 → R3 |
| F46 2 · Ocupar: falha ao salvar | `377:10240` | O3f → O4f → O6 → tentar de novo ou cancelar |
| F46 3 · Ocupar: vaga tomada por outra pessoa | `377:10288` | O3c → O4c → O7 |
| F46 4 · Liberar: falha | `377:10336` | R1f → R2f → R4 → tentar de novo ou cancelar |
| F46 5 · Garagem: erro e tentar novamente | `373:9490` | A4 → A2 → A1 |
| F46 6 · Pagamentos: erro e tentar novamente | `373:9851` | A7 → A5 → A1 |
| F46 7 · Lista longa | `376:9601` | L1 → L2 → L3 → L4 |

No roteiro 1, tocar em Marcos Lima leva a O2s e tocar no Civic leva a O2v. Cancelar, em qualquer passo, volta a A1. Sem clique: cartões de Fernanda e José, Vaga 03, Perfil, abas, e os frames estáticos A3, A6, A8, A9 e T1. O5, O7, R3 e L4 são fins de roteiro.

## 5. Hierarquia da informação

1. Garagem: contagem de ocupadas, depois as vagas 01 a 03 (número, veículo, situação).
2. Pagamentos pendentes: quantidade, total a receber e em atraso, depois as parcelas por vencimento, da mais antiga para a mais nova (cliente, OS, vencimento, valor, situação).
3. Barra de abas fixa.

O total vem de `GET /api/v1/parcelas/resumo` (F49), não da soma das páginas. Se o resumo ou a lista falhar, a seção mostra um único erro.

## 6. Responsivo

Desenhado em 360: cartões ocupam a largura, margem de 16, o Início é uma lista única rolável e, com fonte ampliada, os cartões crescem em altura. **768 e 1280 não foram desenhados.** Proposta para a F47, ainda sem desenho: centralizar o conteúdo com largura máxima e manter a mesma ordem.

## 7. Textos novos

Chaves propostas para `apps/mobile/src/i18n/strings.ts`; ainda não existem no código.

| Chave | Texto |
|---|---|
| `inicio.garagem.carregando` | Carregando vagas… |
| `inicio.garagem.erroTitulo` | Não foi possível carregar as vagas |
| `inicio.pagamentos.carregando` | Carregando pagamentos… |
| `inicio.pagamentos.erroTitulo` | Não foi possível carregar os pagamentos |
| `inicio.pagamentos.vazioTitulo` | Não há valores pendentes |
| `inicio.pagamentos.vazioTexto` | Quando houver parcelas a receber, elas aparecem aqui. |
| `inicio.pagamentos.carregandoMais` | Carregando mais parcelas… |
| `inicio.pagamentos.erroMais` | Não foi possível carregar mais parcelas. |
| `inicio.erro.internet` | Verifique a internet da oficina e tente de novo. |
| `vaga.ocupar.titulo` | Ocupar a Vaga {numero}? |
| `vaga.ocupar.instrucaoCliente` | Escolha o cliente que vai ocupar a Vaga {numero}. |
| `vaga.ocupar.semVeiculo` | Só é possível ocupar a vaga com um veículo já cadastrado. Volte e escolha outro cliente. |
| `vaga.ocupar.veiculoEmOutraVaga` | O {veiculo} já está na Vaga {numero}. |
| `vaga.ocupar.erro` | Não foi possível ocupar a vaga |
| `vaga.ocupar.conflito` | Outra pessoa ocupou a Vaga {numero} antes. |
| `vaga.ocupar.sucesso` | Vaga {numero} ocupada pelo {veiculo}. |
| `vaga.liberar.titulo` | Liberar a Vaga {numero}? |
| `vaga.liberar.texto` | O {veiculo} sai da vaga. A ordem de serviço não muda. |
| `vaga.liberar.erro` | Não foi possível liberar a vaga |
| `vaga.liberar.sucesso` | Vaga {numero} liberada. |

Valores e datas no app: `Intl` em `pt-BR`.

## 8. Acessibilidade

Ordem de foco, nomes acessíveis e anúncios estão anotados em N1 a N3. Resumo: o diálogo recebe o foco no título, prende o foco e o devolve ao cartão da vaga; erros são anunciados com prioridade; mudanças de vaga e carregamento, sem mover o foco. Cor nunca é o único sinal: a situação aparece escrita, a aba selecionada tem pílula e peso, o foco tem anel e a indisponível tem risco no ícone.

### Contraste (calculado pela fórmula da WCAG)

| Par | Frente | Fundo | Razão | Mínimo |
|---|---|---|---|---|
| Texto na barra petróleo | `#FFFFFF` | `#1E3A3F` | 12.12 | 4.5 |
| Texto sobre fundo | `#1E3A3F` | `#F7F5F2` | 11.14 | 4.5 |
| Texto sobre superfície neutra | `#1E3A3F` | `#EDE9E4` | 10.03 | 4.5 |
| Texto secundário sobre cartão | `#6E6A66` | `#FFFFFF` | 5.36 | 4.5 |
| Texto secundário sobre fundo | `#6E6A66` | `#F7F5F2` | 4.93 | 4.5 |
| Atrasado | `#8C4A44` | `#FFFFFF` | 6.61 | 4.5 |
| Parcial | `#8A6A2F` | `#FFFFFF` | 5.02 | 4.5 |
| Aba inativa | `#B7B2AC` | `#1E3A3F` | 5.76 | 4.5 |
| Texto sobre `color/cyan/28` | `#FFFFFF` | `#33575D` | 7.89 | 4.5 |
| Texto sobre erro | `#FFFFFF` | `#B5453D` | 5.41 | 4.5 |
| Barra de ocupação livre | `#8C8780` | `#F7F5F2` | 3.28 | 3.0 |
| Borda da busca | `#8C8780` | `#F7F5F2` | 3.28 | 3.0 |

"Cancelar" desabilitado mede 4,01:1 (`#6E6A66` sobre `#E2DEDA`); controle inativo é isento. A seta dos cartões do C01 mede 2,50:1 (`#A8A39D` sobre branco): enfeite, o cartão inteiro é o botão; o componente aprovado não foi alterado.

### Alvos de toque

Vaga 328 × 62, cliente 328 × 66, veículo 328 × 62, botão 328 × 50, busca 328 × 46, aba 72 × 62. **Perfil e Voltar medem 36 × 36 no desenho e no protótipo.** Na implementação, ampliar para 44 × 44 (`hitSlop` 4).

## 9. Dados pessoais e premissas

O protótipo usa só nomes, placas, telefones e valores fictícios; não há tratamento de dado pessoal real. Base legal e retenção ficam para a F48 e a F52. O C01 aprovado mostra telefone; o Início mostra só o nome do cliente.

Premissas (3 vagas; um veículo não ocupa duas) conferidas com o contrato escrito em `docs/product/F46-F51-fluxo-menu-principal.md`. A API não está implementada. O `409` da API não distingue vaga ocupada de veículo em outra vaga: o app precisa reler `GET /api/v1/vagas` para escolher a mensagem.

## 10. Aprovação

| Campo | Registro |
|---|---|
| Quem aprova (papel) | Product Owner |
| Situação | Pendente |
| Data |  |
| Frames aprovados |  |
| Versão nomeada no Figma | Não salva: a permissão da ferramenta não foi concedida. Título sugerido: "F46 — protótipo do Início para aprovação" |

## 11. Não verificado e divergências

- O modo Present não foi percorrido (o servidor MCP não o aciona). As ligações foram conferidas pela leitura do grafo: destinos fora da seção, 0.
- A instrução `figma-use` não pôde ser carregada nesta sessão.
- L2 foi conferido só na captura geral da seção. A cor do ícone na variante Selecionado foi conferida na captura do componente.
- Aba ativa: o `276:4987` usa rótulo branco com pílula; `identidade-visual.md` diz "primary". Mantido o frame.
- Os frames de estado mantêm a barra de abas do `276:4987`; o componente novo não foi instanciado neles.
