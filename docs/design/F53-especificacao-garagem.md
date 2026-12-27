# F53 — Início: seção Garagem (especificação)

Autor: ESQUADRO, 2026-12-25. Etapa 1 de 3 (especificação; a implementação é da ORLA).

## 1. Origem e situação

Figma [`FPdB8RymAnN81pbKfizdzE`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9123), página `20:2132`, seção `373:9123`.
Documento da F46: `docs/design/F46-prototipo-inicio.md`, só na branch `origin/feat/f46-prototipo-do-inicio-estados-e-fluxo-de-v`.
Contrato da API: `docs/api/vagas.md`, só na branch `origin/feat/f48-api-de-vagas-da-garagem`.

O protótipo **não está aprovado no registro**: a seção do Figma e o documento da F46 dizem "aguardando aprovação". Esta especificação descreve o que está nos frames hoje; mudança na aprovação muda este documento.

Leitura feita só em modo de consulta (estrutura, variáveis e captura da seção). Nada foi criado nem alterado no Figma. O modo Apresentar não foi executado.

## 2. Hierarquia e fluxo

Hierarquia do Início: cabeçalho "Início" com Perfil → título "Garagem" e indicador → barra de ocupação → cartões de vaga, na ordem de `numero`. A seção de pagamentos dos frames é da F54 e não entra.

```
Início
  toque em vaga livre
    O1 Selecionar cliente → O2 Selecionar veículo → O3 diálogo "Ocupar a Vaga N?"
      O1: busca, sem resultado, erro
      O2: cliente sem veículo (O2s), veículo em outra vaga (O2v), erro
      O3: O4 enviando → O5 sucesso | O6 erro (tentar de novo) | O7 conflito
  toque em vaga ocupada
    R1 diálogo "Liberar a Vaga N?" → R2 enviando → R3 sucesso | R4 erro
```

O1 e O2 são telas inteiras, com cabeçalho e "Cancelar" no rodapé. O3 e R1 são diálogos sobre o véu. Sucesso e conflito voltam ao Início.

## 3. Nós lidos

| Estado | Nó | Estado | Nó |
|---|---|---|---|
| A1 com vagas | `373:9124` (Garagem `373:9127`) | O3 confirmar | `375:9504` (diálogo `375:9527`) |
| A2 carregando | `373:9237` | O4 ocupando | `375:9534` |
| A3 tudo livre | `373:9361` | O6 erro ao ocupar | `375:9568` |
| A4 erro | `373:9490` | O5 sucesso | `375:9598` |
| O1 cliente | `375:9293` | O7 conflito | `375:9718` |
| O2 veículo | `375:9357` | R1 confirmar | `375:9838` |
| O2s sem veículo | `375:9441` | R2 liberando | `375:9947` |
| O2v em outra vaga | `375:9471` | R4 erro ao liberar | `375:10060` |
| Foco / rótulos / anúncios / contraste | `378:9896` / `9899` / `9902` / `9905` | R3 sucesso | `375:10169` |

Componentes do arquivo: diálogo `198:4358`; botão primário `174:3027`, secundário `174:3029`, desabilitado `174:3031`, carregando `174:3033`; faixa de aviso `174:3079`, erro `174:3064`, sucesso `174:3069`; busca de cliente `20:1203`; cartão de cliente `20:1220`; cabeçalho `20:2051`; ícone de carro `10:286`.

## 4. Medidas, tokens e tipografia

Valores em px do frame de 360. Tokens de `apps/mobile/src/theme/tokens.ts`; nenhum token de cor novo.

### 4.1 Seção (`373:9127`, 328 × 254, vertical, intervalo 10 `spacing.s10`; margem da tela 16 `spacing.md`)

Título (`373:9128`, 328 × 28, horizontal, intervalo 8 `spacing.sm`)
  "Garagem": `typography.title` (Barlow Condensed SemiBold 24), `color.text.primary`
  Indicador (`373:9130`, 120 × 23): fundo `color.surface.neutral`, `radius.pill`, padding 4/10, `typography.badge` (Inter SemiBold 12), `color.text.primary`

Barra (`373:9132`, 328 × 4, intervalo 4 `spacing.xs`)
  um segmento por vaga, na ordem de `numero`, largura igual (flex 1; 107 no frame), altura 4, raio 2
  ocupada: `color.text.primary` (#1E3A3F); livre: `color.border.default` (#8C8780)
  não há token de raio 2: criar `radius.xs = 2` (único token novo)

Lista (`373:9136`): intervalo 8 `spacing.sm`

### 4.2 Cartão de vaga (328 × 62)

Fundo `color.surface.default`, borda 1 `color.border.divider` (#E2DEDA), `radius.sm`, padding 12 `spacing.s12`, intervalo 10 `spacing.s10`. Altura mínima 62, cresce com fonte ampliada. Cartão inteiro é o alvo de toque.

Ícone: quadrado 36 (`size.iconButton`), `radius.sm`
  ocupada: fundo `#1E3A3F`, carro 20 (`iconSize.row`) branco
  livre: fundo `color.surface.neutral`, letra "P" Barlow Condensed SemiBold 19, `color.text.primary`
Textos (coluna, intervalo 1; `text.primary` = #1E3A3F, `text.secondary` = #6E6A66)
  linha 1: `typography.caption` (Inter 12), `color.text.secondary`
  linha 2: Inter SemiBold 14 (`typography.label`), `color.text.primary`
Selo "Ocupada" (só na ocupada): 70 × 23, fundo `color.surface.neutral`, sem contorno, `radius.pill`, padding 4/8, `typography.badge`

| Vaga | Linha 1 | Linha 2 |
|---|---|---|
| ocupada | Vaga 01 · há 2 h | Civic · ABC1D23 |
| ocupada sem data válida (fora do frame) | Vaga 01 · Tempo não informado | Civic · ABC1D23 |
| livre | Vaga 02 | Livre |

O número tem dois dígitos (`String(numero).padStart(2, '0')`).

### 4.3 Telas de escolha

Cabeçalho 360 × 56 (`ScreenHeader` com `back`). Corpo com padding 16 e intervalo 12 `spacing.s12`. "Cancelar" secundário 328 × 50 no rodapé.
O1: instrução Inter 14 `text.secondary`; busca 328 × 46; cartões 328 × 66 (avatar 40 com iniciais, nome Inter SemiBold 15, segunda linha Inter 13, seta); rodapé "Depois de escolher o cliente, escolha o veículo."
O2: instrução; cartões 328 × 62 (ícone 36, marca Inter 12, "modelo · placa" Inter SemiBold 14, selo "Disponível" ou "Na Vaga NN").
O2s: mensagem; "Adicionar veículo" primário, "Escolher outro cliente" secundário, "Cancelar".
O2v: faixa de aviso 328 × 44 acima dos botões, aparece ao tocar o veículo já alocado.

### 4.4 Diálogos

310 de largura no frame, `color.surface.default`, padding 20, intervalo 12, véu `color.surface.overlay`. Título SemiBold 20; texto Inter 14 `text.secondary`; botões empilhados 268 × 50, ação principal em cima, "Cancelar" embaixo, sem X.

### 4.5 Aviso de resultado

O5, O7 e R3 mostram o aviso no rodapé da tela, acima das abas, fora do conteúdo da seção. Sucesso: contorno verde com ícone de confirmação. Conflito: contorno bronze com triângulo.

## 5. Os quatro estados

| Estado | Título e indicador | Barra | Conteúdo |
|---|---|---|---|
| Carregando (A2) | só "Garagem" | oculta | 3 esqueletos 328 × 62 (cartão branco com borda, padding 14, intervalo 8, barras 90 × 12 e 180 × 14 em `color.surface.skeleton`, raio 4) e "Carregando vagas…" Inter 12 `text.secondary` |
| Vazio (A3) | "0 de 3 ocupadas" | toda livre | os cartões livres; sem mensagem própria |
| Erro (A4) | só "Garagem" | oculta | cartão 328 × 147 (branco, borda `border.divider`, raio 8, padding 14, intervalo 8): "Não foi possível carregar as vagas" (SemiBold 14), "Verifique a internet da oficina e tente de novo." (14, `text.secondary`), botão secundário "Tentar novamente" 298 × 50 |
| Sucesso (A1) | "2 de 3 ocupadas" | proporcional | cartões |

Três esqueletos é desenho, não regra: a quantidade de vagas vem da API. O contrato da F48 diz que são 3 vagas fixas, mas o app não fixa o número. Lista vazia não tem frame: tratar como erro da seção.

Recarga ao voltar (`useRefreshOnFocus`): mantém os cartões na tela, sem esqueleto. Se falhar, mantém os dados e mostra `InlineAlert` "Não foi possível atualizar as vagas." (fora do frame).

## 6. Textos (`inicio.garagem.*`)

A F46 propôs `vaga.*`; a F53 pede `inicio.garagem.*`. Prefixo abaixo omitido: `inicio.garagem.`

| Chave | Texto |
|---|---|
| titulo | Garagem |
| indicador | {ocupadas} de {total} ocupadas |
| numero | Vaga {numero} |
| comTempo | Vaga {numero} · {tempo} |
| livre | Livre |
| ocupada | Ocupada |
| carregando | Carregando vagas… |
| erro.titulo | Não foi possível carregar as vagas |
| erro.mensagem | Verifique a internet da oficina e tente de novo. |
| erro.tentar | Tentar novamente |
| erro.tentarRotulo | Tentar novamente, carregar as vagas |
| falhaAtualizar | Não foi possível atualizar as vagas. |
| cliente.titulo | Selecionar cliente |
| cliente.instrucao | Escolha o cliente que vai ocupar a Vaga {numero}. |
| cliente.buscaRotulo | Buscar cliente por nome, telefone ou e-mail |
| cliente.busca | Buscar por nome, telefone ou e-mail |
| cliente.rodape | Depois de escolher o cliente, escolha o veículo. |
| cliente.carregando | Carregando clientes… |
| cliente.semResultado | Nenhum cliente encontrado |
| cliente.erro | Não foi possível carregar os clientes |
| veiculo.titulo | Selecionar veículo |
| veiculo.instrucao | Veículos de {cliente}. Escolha um para a Vaga {numero}. |
| veiculo.carregando | Carregando veículos… |
| veiculo.erro | Não foi possível carregar os veículos |
| veiculo.disponivel | Disponível |
| veiculo.naVaga | Na Vaga {numero} |
| veiculo.emOutraVaga | O {veiculo} já está na Vaga {numero}. |
| semVeiculo.mensagem | {cliente} não tem veículo cadastrado. |
| semVeiculo.explicacao | Só é possível ocupar a vaga com um veículo já cadastrado. Adicione um veículo ou escolha outro cliente. |
| semVeiculo.adicionar | Adicionar veículo |
| semVeiculo.adicionarRotulo | Adicionar veículo para {cliente} |
| semVeiculo.outroCliente | Escolher outro cliente |
| cancelar | Cancelar |
| ocupar.titulo | Ocupar a Vaga {numero}? |
| ocupar.texto | {veiculo}, de {cliente}. |
| ocupar.confirmar | Ocupar vaga |
| ocupar.enviando | Ocupando… |
| ocupar.erroTitulo | Não foi possível ocupar a vaga |
| ocupar.erroTexto | Verifique a internet da oficina e tente de novo. A Vaga {numero} continua livre. |
| ocupar.tentarRotulo | Tentar novamente, ocupar a Vaga {numero} |
| ocupar.conflito | Outra pessoa ocupou a Vaga {numero} antes. |
| ocupar.sucesso | Vaga {numero} ocupada pelo {veiculo}. |
| liberar.titulo | Liberar a Vaga {numero}? |
| liberar.texto | O {veiculo} sai da vaga. A ordem de serviço não muda. |
| liberar.confirmar | Liberar vaga |
| liberar.enviando | Liberando… |
| liberar.erroTitulo | Não foi possível liberar a vaga |
| liberar.erroTexto | Verifique a internet da oficina e tente de novo. A Vaga {numero} continua ocupada. |
| liberar.tentarRotulo | Tentar novamente, liberar a Vaga {numero} |
| liberar.sucesso | Vaga {numero} liberada. |
| conflito.simultaneo | Outra gravação aconteceu ao mesmo tempo. Confira as vagas e tente de novo. |
| conflito.naoEncontrado | Esse registro não existe mais. Confira as vagas e tente de novo. |

Sem frame: `falhaAtualizar`, `cliente.carregando`, `cliente.semResultado`, `cliente.erro`, `veiculo.carregando`, `veiculo.erro`, `conflito.*`.
`{veiculo}` nos diálogos e avisos é "modelo · placa".

## 7. Tempo na vaga

Função pura `formatarTempoNaVaga(ocupadaDesde: string | null, agora: Date)`; o relógio entra por parâmetro.

| Decorrido | Visual | Leitor de tela |
|---|---|---|
| < 1 min (inclui data no futuro) | há menos de 1 min | há menos de 1 minuto |
| 1 a 59 min | há N min | há 1 minuto / há N minutos |
| 1 a 23 h | há N h | há 1 hora / há N horas |
| ≥ 24 h | há 1 dia / há N dias | há 1 dia / há N dias |
| data ausente ou inválida | Tempo não informado | tempo não informado |

Sempre arredonda para baixo. Chaves `inicio.garagem.tempo.{menosDeUm,minutos,horas,dia,dias}` e, para o falado, `inicio.garagem.tempo.falado.*` com singular e plural. Não usar `Intl.RelativeTimeFormat`: as formas abreviadas são fixadas pelo critério (suporte no Hermes não verificado nesta etapa). A API manda UTC com até microssegundos: cobrir esse formato no teste (`2026-12-25T12:00:00.123456Z`). O tempo é recalculado na recarga, sem cronômetro.

## 8. Reaproveitamento

| Necessidade | Componente | Ajuste |
|---|---|---|
| Cabeçalho, voltar, Perfil | `ScreenHeader` | nenhum |
| Contêiner | `ScreenContainer constrained` | nenhum |
| Botões e carregando | `Button` (`loading`, `loadingLabel`, `disabled`) | nenhum |
| Diálogos | `ConfirmDialog` (`stacked`, `confirmFirst`) | acrescentar `confirming` e `busyLabel`: repassa `loading` ao confirmar, `disabled` ao cancelar e ignora `onRequestClose`. Conferir o título (`dialogTitle` é Bold 22; frame SemiBold 20): vale o componente já usado no app, registrar |
| Busca | `ClientSearchBar` ou `SearchField` | o texto visível atual já serve; o rótulo falado passa a ser o de `inicio.garagem.cliente.buscaRotulo` |
| Cartão de cliente | `ClientRow` | propriedade para a dica (hoje "Abre os dados do cliente") |
| Lista de clientes | `usePaginatedList(listarClientes)` | não usar `ClientList`: traz "Novo cliente" |
| Veículos do cliente | `useClientVehicles` | nenhum |
| Selo "Ocupada", "Disponível" | `StatusBadge` | tom novo preenchido `surface.neutral` sem cor de contorno visível (`neutral` é branco com contorno) |
| Aviso de sucesso | `InlineNotice` | posição: rodapé acima das abas |
| Conflito e O2v | `InlineAlert tone="warning"` | anúncio: ver 9.3 |
| Cliente sem resultado, erro nas telas de escolha | `StateView` | nenhum |
| Recarga e foco | `useRefreshOnFocus`, `useRestoreFocusOnClose`, `useAnnounce` | nenhum |

Componentes novos (só composição de tokens e `useFocusRing`):
`GarageSlotCard`: `ListRow` põe o título em cima e termina em seta; o frame põe o texto pequeno em cima, selo no fim e altura 62. Mudar o `ListRow` afetaria todas as listas.
`GarageOccupancyBar`: não existe barra no app.
Erro dentro da seção: `ErrorState` e `StateView` são de tela cheia e `EmptyCard` não tem botão. Primeiro tentar `StateView`; se não couber o cartão do frame, compor com `Button variant="secondary"` dentro da seção.
Esqueleto: conferir o que `StateView state="loading"` desenha; se não for o do frame, compor na seção.

`apps/mobile/src/components/ui/vehicle-tile` mede 40 e usa outra cor; o frame pede 36 em #1E3A3F. Não alterar o `VehicleTile`: o quadrado fica dentro do `GarageSlotCard`.

## 9. Acessibilidade (WCAG 2.2 AA)

### 9.1 Foco

Início: "Início" → "Perfil" → "Garagem" → indicador → vagas → abas. Erro: título → mensagem → "Tentar novamente".
Telas de escolha: Voltar → título → instrução → busca → cartões → aviso → botões.
Diálogo: foco no título ao abrir, preso (título → mensagem → principal → Cancelar), Voltar do Android = Cancelar, não fecha durante o envio. `ConfirmDialog` hoje não move o foco ao título: implementar.
Ao fechar (salvar ou cancelar), o foco volta ao cartão da vaga de origem (`useRestoreFocusOnClose`).

### 9.2 Nomes

| Elemento | Nome acessível | Papel / estado |
|---|---|---|
| Título | Garagem | cabeçalho |
| Indicador | 2 de 3 vagas ocupadas | texto |
| Barra, ícones, "P", esqueletos, véu | oculto | |
| Vaga ocupada | Vaga 01, ocupada há 2 horas, Civic, placa ABC1D23. Liberar. | botão, um só elemento |
| Vaga livre | Vaga 02, livre. Ocupar. | botão |
| Cliente | Roberto Alves, (11) 98888-1234 | botão |
| Veículo | Chevrolet Onix, placa RBA2C45, disponível | botão |
| Veículo alocado | Honda Civic, placa ABC1D23, na Vaga 01 | botão |
| Enviando | Ocupando / Liberando | ocupado; "Cancelar" desabilitado |

Não há imagem informativa, então não há texto alternativo além dos nomes acima.

### 9.3 Anúncios (sem mover o foco)

Educados: "Carregando vagas"; "Vaga 02 ocupada pelo Onix, placa RBA2C45. 3 de 3 vagas ocupadas."; "Vaga 01 liberada. 1 de 3 vagas ocupadas."; "Ocupando"; "Liberando"; "O Civic, placa ABC1D23, já está na Vaga 01."; "Nenhum cliente encontrado".
Imediatos: "Não foi possível carregar as vagas. Verifique a internet da oficina e tente de novo."; "Não foi possível ocupar a vaga. A Vaga 02 continua livre."; "Não foi possível liberar a vaga. A Vaga 01 continua ocupada."; "Outra pessoa ocupou a Vaga 02 antes."
`InlineAlert tone="warning"` anuncia como imediato; no O2v use o tom que anuncie educado ou registre a divergência. Um anúncio por evento: não somar `useAnnounce` a componente que já anuncia.

### 9.4 Alvos e contraste

Alvos: vaga 328 × 62, cliente 328 × 66, veículo 328 × 62, botões 50 de altura, busca 46, voltar e Perfil 36 visíveis com área ampliada até `minTouchTarget` (48). Todos acima de 24 × 24.
Situação nunca só por cor: texto "Livre" / selo "Ocupada"; o indicador repete a barra em texto.
Contraste calculado a partir dos tokens (teste `f53-spec.test.mjs`): texto #1E3A3F sobre branco, #F7F5F2 e #EDE9E4; #6E6A66 sobre branco e #F7F5F2; segmentos da barra sobre #F7F5F2 (≥ 3). A borda #E2DEDA do cartão é decorativa.

## 10. Comportamento responsivo

360: margem 16, cartões em coluna única, largura fluida (328 é resultado, não valor fixo).
768 e 1280: não desenhados na F46. Proposta: mesma coluna única, centralizada, com `layout.contentMaxWidth` (560) via `ScreenContainer constrained`; diálogo limitado a `layout.dialogMaxWidth`.
Fonte ampliada: cartões crescem em altura; linha 2 quebra em vez de cortar; o título e o indicador podem quebrar linha.
Conteúdo rola na vertical; o aviso de resultado não cobre o último cartão (reservar o espaço).

## 11. Dados e API

`GET /api/v1/vagas` → `[{id, numero, veiculo: {id, modelo, placa} | null, ocupadaDesde | null}]`
`PUT /api/v1/vagas/{id}/ocupacao` `{ "veiculoId": 12 }` → 200; `DELETE` na mesma rota → 204.
`GET /clientes` (busca) e `GET /clientes/{id}/veiculos` (existentes).

| Resposta | Tela |
|---|---|
| 409 `VAGA_OCUPADA` | fecha, recarrega, aviso `ocupar.conflito` (O7) |
| 409 `VEICULO_EM_OUTRA_VAGA` | recarrega as vagas, acha o número pelo `veiculo.id`, volta a O2 com `veiculo.emOutraVaga` |
| 409 `GRAVACAO_SIMULTANEA` | recarrega, aviso `conflito.simultaneo` |
| 404 `VAGA_NAO_ENCONTRADA` / `VEICULO_NAO_ENCONTRADO` | recarrega, aviso `conflito.naoEncontrado` |
| 401 | fluxo de sessão existente |
| sem rede, demais | O6 / R4, escolha mantida |

Decidir pelo campo `codigo`, não pela mensagem. Um envio por vez: trava por referência (como em `useFormSubmit`), sem reenvio automático. Resposta da API é entrada não confiável: validar com guarda de tipo.

LGPD: nome do cliente (achar o veículo), modelo e placa (identificar o carro), data de entrada (mostrar o tempo). Base legal proposta art. 7º, V, **a confirmar**. Retenção no app: só memória, descartados ao sair do fluxo (nome) ou ao encerrar a sessão (demais); retenção no servidor é da F48. O frame mostra telefone no cartão de cliente: é o mesmo dado da lista de clientes, não persistir. Nada em disco, log ou parâmetro de rota (levar só ids).

## 12. Divergências entre o frame, os critérios e a API

Nada foi redesenhado. "Seguir" é o que a implementação faz até alguém decidir.

| # | Divergência | Seguir | Quem decide |
|---|---|---|---|
| D1 | F46 "aguardando aprovação"; o pedido da F53 a chama de aprovada | frames atuais | PO |
| D2 | Vaga livre: frames e F46 (decisão do PO registrada lá) "Livre"; critérios 01/03, glossário e `docs/product` desta branch "Sem veículo". A atualização de US-INI-GAR-01 existe só na branch da F46 | "Livre" (paridade); é só o valor de uma chave | PO, antes do QA |
| D3 | O5 e O7 mostram "agora"; critério: "há menos de 1 min" | critério (regra testável) | PO; ajustar o frame |
| D4 | O2s tem "Adicionar veículo"; o escopo da F53 exclui cadastro dentro do fluxo. A F46 atribui o retorno do cadastro à F53 | botão abre a rota existente `/clientes/[clienteId]/veiculos/novo`; o retorno automático a O2 não está garantido no escopo | PO |
| D5 | Critério 05 fala em "confirmação indisponível"; O2s não tem botão de confirmar | frame: não existe confirmação | PO |
| D6 | O1 mostra "2 veículos" / "Nenhum veículo"; `GET /clientes` não devolve quantidade | segunda linha com telefone ou e-mail, sem quantidade | PO, ou API em feature própria |
| D7 | O1 e N2 dizem "documento"; a API busca só por nome, e-mail e telefone (`ClienteRepository.buscar`) | texto com "e-mail", igual ao da lista de clientes | PO; ajustar o frame |
| D8 | Critério 18 espera 409 ao liberar vaga já liberada; a API responde 204 | tratar como sucesso e recarregar; reescrever o critério | PO |
| D9 | `DELETE` não diz qual veículo liberar: se outra pessoa trocou o carro, sai o carro novo sem aviso | recarregar as vagas ao abrir R1 reduz a janela, não elimina | arquitetura / F48 |
| D10 | Critério 20: vagas cheias sem ação de ocupar; não há frame 3/3 próprio | O5 é a referência; só vaga livre ocupa | — |
| D11 | Sem frame: busca sem resultado, carregando e erro de cliente e veículo, "Tempo não informado", gravação simultânea | componentes existentes (seções 4 a 8) | PO pode pedir frame |
| D12 | 768 e 1280 não desenhados | coluna de 560 | PO |

Não lidos ou não verificados: modo Apresentar; leitor de tela, teclado e fonte ampliada em aparelho; API em execução; frames A5 a A9 (pagamentos, F54).

## 13. Pronto para implementar

Antes da validação contra a API real, F48 precisa estar nesta branch (o contrato confirma data com fuso, horário do servidor e 409 com código). F46 e F48 não estão mescladas aqui.
