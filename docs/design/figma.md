# Arquivo Figma da operação OP-002

> **Referência de alta fidelidade (desde 2026-11-16, decisão da pessoa, F41):**
> https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE (`FPdB8RymAnN81pbKfizdzE`, "Feito-pelo-Claude-Desing").
> Detalhe e lista viva de nós na seção "Referência F41 (FPdB8)" logo abaixo.
> O arquivo `DLqbSzzKRxiN2eyvXG73Lr` descrito a seguir é **histórico da v1** (F24, F25, F34): não é mais referência de paridade e não é editado.

- **Arquivo (histórico v1)**: OP-002 app-mecanica-sao-jorge
- **Link**: https://www.figma.com/design/DLqbSzzKRxiN2eyvXG73Lr
- **file_key**: `DLqbSzzKRxiN2eyvXG73Lr`
- **Pasta**: `team::1274094162661077353` / projeto `681115069` (pasta da operação)
- **Criado por**: ESQUADRO, via `create_new_file` (Figma MCP oficial `figma-remote`, OAuth, sem `FIGMA_TOKEN`), em 2026-11-07
- **Acesso**: confirmado com `whoami` antes da criação — handle "Leticia Moraes", plano "Time Pessoal" (`team::1274094162661077353`), sem bloqueio

Um arquivo por operação. Toda nova entrega de design desta operação (F24, e as
próximas F25+) continua neste mesmo arquivo, em páginas novas, sem criar
arquivo adicional.

## Referência F41 (FPdB8) — lista viva de nós aprovados

Lido por ESQUADRO em **2026-11-16** com o Figma MCP oficial (`figma-remote`), sessão `0aa749b1-35d2-40cf-aabc-92c54f24f036`.
Regra de edição e escopo: ADR-014, seção "Edição do arquivo de referência".

**Acesso (US-PAR-11), saída real de `whoami`:**
`{"handle":"Leticia Moraes","plans":[{"name":"Time Pessoal","seat":"Full","tier":"student","key":"team::1274094162661077353","role":"admin"}]}` (e-mail omitido aqui de propósito). Leitura de `get_metadata`, `get_screenshot`, `get_design_context` e `get_variable_defs` do arquivo `FPdB8RymAnN81pbKfizdzE`: sem erro de permissão.

**Páginas do arquivo:** `20:2131` "01 — Wireframes", `20:2132` "02 — Alta fidelidade", `1:66` "Componentes".
Na página `20:2132` há duas seções: `10:3936` "Mecânica São Jorge — 49 telas de alta fidelidade" (referência da F41) e `62:1529` "Complementos de fluxo — 9 telas de alta fidelidade" (6136, 0; **posterior à leitura de 14/11, fora do escopo da F41, não tocada**).

| Tela e estado | Frame | Nó (verificado por `get_metadata` em 16/11) | Captura "antes" |
|---|---|---|---|
| Login, estado inicial | 1a — Login | `10:895` (362 × 772; tela `10:900`, 362 × 742) | `f41-capturas/figma-fpdb8-login-vazio-10-895.png` |
| Login, erro de credencial | 1b — Login — erro de credencial | `10:936` | `f41-capturas/figma-fpdb8-login-erro-credencial-10-936.png` |
| Cabeçalho com botão de usuário (e padrão "Sem conexão") | 1c — Sem conexão (padrão global) | `10:981` | `f41-capturas/figma-fpdb8-ordens-sem-conexao-cabecalho-10-981.png` |
| Perfil | 1av — Perfil | `10:3842` | `f41-capturas/figma-fpdb8-perfil-10-3842.png` |
| Diálogo de logout | 1aw — Sair — confirmação | `10:3886` | `f41-capturas/figma-fpdb8-logout-10-3886.png` |
| Tab bar, Ordens selecionado | símbolo `Alta fidelidade / Navegação inferior / Ordens · Clientes · Catálogo · Financeiro` | **`20:1102`** (360 × 62) | `f41-capturas/figma-fpdb8-tabbar-ordens-20-1102.png` |
| Tab bar, Clientes selecionado | mesmo nome, sufixo `/ 2` | **`20:1340`** (360 × 62) | `f41-capturas/figma-fpdb8-tabbar-clientes-20-1340.png` |
| Cabeçalho "Ordens de Serviço" com botão de usuário | símbolo `Alta fidelidade / Cabeçalho / Ordens de Serviço` | `20:1079` (360 × 56) | — |
| Cabeçalho "Perfil" com seta de voltar | símbolo `Alta fidelidade / Cabeçalho / Perfil` | `20:2083` | — |
| Botão Entrar | símbolo | `20:1073` (304 × 50) | — |
| Cartão do Perfil | símbolo | `20:2097` (328 wide) | — |

**Id da tab bar (achado 11 do CARTOGRAFO), verificado por `get_metadata` em 16/11:** os dois ids existem e não se contradizem. **`20:1102`** é o **componente** (símbolo, na seção "Componentes reutilizáveis", 360 × 62) e **`20:1103`** é a **instância** dele posicionada dentro do frame 1c (x 1, y 679, 360 × 62; mesmos 4 itens de 90 × 62, ícone 22 em x 34 / y 11,5, rótulo em y 37,5). A referência de paridade é o componente (`20:1102` Ordens selecionado, `20:1340` Clientes selecionado); `20:1103` é só onde ele aparece na tela. O ADR-014 pode citar os dois, com essa distinção.

**Capturas "antes":** exportadas em 1x lógico (410 × 804 com margem do frame de apresentação; as da tab bar em 360 × 62), todas abaixo de 100 KB. Guardam o estado dos frames **antes de qualquer edição da F41** (regra de edição, passo 2).

**Variáveis do arquivo (leitura de `get_variable_defs` em `10:895`):** o arquivo foi gerado por importação de HTML e as variáveis têm **nome automático por matiz e luminosidade**, sem papel (`color/cyan/18` = `#1E3A3F`, `color/red/47` = `#B5453D`, `color/grey/96` = `#F7F5F2`, `color/orange/87` = `#E2DEDA`, `color/grey/42` = `#6E6A66`, `color/grey/64` = `#A8A39D`, `color/grey/70` = `#B7B2AC`, `color/cyan/28` = `#33575D`, `color/grey/93-3` = `#F6E7E5`, `color/red/79` = `#E2B5B0`, `color/red/38` = `#923631`). Isso **foge da convenção `<categoria>/<papel>/<estado>`** da casa; a coleção `OP-002 Identidade v2` do ADR-014 é quem corrige, e só entra depois da aprovação dos tokens (US-PAR-07). Até a leitura de 14/11 nenhuma variável semântica existia; **em 16/11 foi criada a coleção `OP-002 Identidade v2` com 6 variáveis** (ver "Sessão de 16/11 com acesso ao Figma" mais abaixo).

### Seção "F41 — estados propostos" (`82:1989`, página `20:2132`, x 7800, y 0)

Criada por ESQUADRO em 2026-11-16 via `use_figma`, só com nós novos (cópias dos frames de referência e frames novos). **Todos aguardam aprovação da pessoa**; enquanto isso **não** fazem parte da lista viva de nós aprovados acima (regra do ADR-014). Sem variável criada.

| Frame | Nó | Captura |
|---|---|---|
| L1 Login — preenchido — proposto | `82:1990` | — |
| L2 Login — carregando — proposto | `82:2024` | — |
| L3 Login — erro de conexão — proposto | `82:2058` | — |
| L4 Login — sessão expirada — proposto | `82:2098` | — |
| P1 Perfil — carregando — proposto | `83:712` | `f41-capturas/figma-fpdb8-proposto-perfil-carregando-83-712.png` |
| P2 Perfil — erro ao carregar — proposto | `83:754` | `f41-capturas/figma-fpdb8-proposto-perfil-erro-83-754.png` |
| T1 Tab bar — foco no item — proposto | `83:817` | `f41-capturas/figma-fpdb8-proposto-tabbar-foco-83-817.png` |
| T2 Tab bar — módulos indisponíveis — proposto | `83:844` | `f41-capturas/figma-fpdb8-proposto-tabbar-desabilitada-83-844.png` |
| C1 Cores AA propostas | `85:744` | `f41-capturas/figma-fpdb8-proposto-cores-aa-85-744.png` |

Observação de método: a instrução `figma-use` não pôde ser carregada nesta sessão; cada passo foi conferido por `get_screenshot`.

A conferência da F41 (planilha, tokens, contraste e estados propostos) está em `docs/design/F41-planilha-fpdb8.md`. Desde 16/11 a prova de paridade é a planilha de valores `docs/design/F41-valores-fpdb8.md` (sem capturas lado a lado).

**Sessão de 16/11 sem acesso ao Figma (ESQUADRO, US-PAR-11).** O ambiente informou que o servidor `figma-remote` exige autenticação e a sessão é não interativa; nenhuma ferramenta `mcp__figma-remote__*` ficou disponível. **Não houve chamada, então não há saída de `whoami` desta sessão.** Nada foi lido nem editado no Figma. Para liberar: `claude mcp login figma-remote` em sessão interativa. Pendente por isso: criar as 3 variáveis aprovadas (placeholder Flint, borda de campo `#8C8780`, aba selecionada `#EE8279`) e religar L1 a L4, C1, T1, T2, `20:1102` e `20:1340`; ajustar o P2 `83:754` (botão cheio + contorno); propor o frame Início; exportar o escudo de `10:895` com origem e liberação.

### Sessão de 16/11 com acesso ao Figma (ESQUADRO, US-PAR-07, US-PAR-11) — o que foi feito

**Saída real de `whoami` (e-mail omitido de propósito):** `{"whoami":{"user_id":"1126488233271433922","handle":"Leticia Moraes","plans":[{"name":"Time Pessoal","seat":"Full","tier":"student","key":"team::1274094162661077353","role":"admin","specs_enabled":true,"code_layers_enabled":true}]}}`. `create_session` no `FPdB8RymAnN81pbKfizdzE` devolveu a sessão `dabe8d86-f507-4d5c-8b04-08048d17d893`. Nenhum erro de permissão em `get_metadata`, `get_design_context`, `get_variable_defs`, `get_screenshot` e `use_figma`.

**Método:** a instrução `figma-use` não pôde ser carregada (não há `get_figma_skill` nem recurso de skill disponível nesta sessão). Cada escrita foi feita em passo pequeno, com leitura do estado antes e conferência depois (leitura por código e `get_screenshot`). Só toquei os nós listados abaixo.

**Coleção criada: `OP-002 Identidade v2`** (`VariableCollectionId:89:712`, modo "Padrão"). Só tem o que a F41 aprovou; **as outras ~70 linhas da tabela do ADR-014 não foram criadas** (ver "Não feito").

| Variável | Id | Valor | Aponta para | Escopo |
|---|---|---|---|---|
| `primitive/flint` | `89:713` | `#6E6A66` | — | todos |
| `primitive/stone` | `89:714` | `#8C8780` | — | todos |
| `primitive/coral` | `89:715` | `#EE8279` | — | todos |
| `color/text/placeholder` | `89:716` | `#6E6A66` | `primitive/flint` | texto |
| `color/border/default` | `89:717` | `#8C8780` | `primitive/stone` | traço |
| `color/text/tabSelected` | `89:718` | `#EE8279` | `primitive/coral` | texto, preenchimento, traço |

A descrição das três semânticas guarda o antes e o depois com a razão de contraste (ADR-014, regra 16).

**Nós religados (lidos de volta por `get_variable_defs`):**

- `color/text/placeholder`: textos `10:926`, `10:933` (frame `10:895`), `82:2117`, `82:2122` (L4). L1, L2 e L3 não têm placeholder (campos preenchidos).
- `color/border/default`: traço dos campos em repouso `10:932`, `82:2008`, `82:2013`, `82:2042`, `82:2047`, `82:2076`, `82:2081`, `82:2116`, `82:2121`. **Não foi religado** o traço dos campos em Crail (`10:925`, `10:960`, `10:965`: foco e erro) nem a borda externa das telas e do cartão (Westar, decorativa).
- `color/text/tabSelected`: rótulo `10:1023` e ícone (`I10:1020;10:42`, `I10:1020;10:43`) em **`20:1102`**; rótulo `10:1141` e ícone (`I10:1136;10:95` a `10:98`) em **`20:1340`**. Como T1 `83:817` é instância de `20:1340`, ele herdou: a leitura posterior achou 5 elementos em `#EE8279` e nenhum em Crail. T2 `83:844` não mudou (os 4 itens continuam em Tide a 50%).
- Efeito colateral aceito: toda instância desses dois componentes no arquivo passa a mostrar o item selecionado em `#EE8279` (é o propósito do componente; o ADR-014 pede isso).

**P2 `83:754`:** botão `83:770` "Tentar novamente" agora é cheio (preenchimento e traço `color/red/47` = Crail, texto `color/white/solid`); `83:815` "Entrar novamente" continua em contorno petro. Medidas intactas (328 × 50, raio 8).

**C1 `85:744`** (criado por mim): título trocado de "aguardam aprovação" para "aprovadas em 16/11/2026" e nome do quadro atualizado. Os exemplos dentro dele continuam com hex direto, de propósito: mostram o antes e o depois.

**Novo frame proposto I1 `89:971` — Início, estado vazio** (na seção `82:1989`, x 1550, y 1850; a seção cresceu de 2450 para 2650 de altura). Tela `89:976` (362 × 742, Pampas): cabeçalho `89:996` (instância de `20:1079`, título "Início", botão de usuário 36 × 36), círculo `89:979` (72, `color/grey/91`) com ícone de documento de 32 (variante 18 da tab bar, traço Spectra, **escolha minha**: o frame não tem ícone de "em breve"), título `89:981` "Em breve" (Barlow Condensed SemiBold 20, petro), mensagem `89:984` "Os módulos da oficina chegam nas próximas versões." (Inter 14 / 21, Flint, centralizada), tab bar `89:1003` (cópia do T2: 4 itens a 50%). Textos, ícone e posições são **proposta minha, não valor do Figma de referência**. **Aguarda aprovação da pessoa**; até lá não faz parte da lista viva (D-20: Início está fora do aceite da F41).

### Releitura de L2, L3, L4, L1, P1, P2 e T1 (16/11, com acesso)

| Nó | Leitura |
|---|---|
| L2 `82:2024` botão `82:2049` | texto **"Entrando…"** (um caractere U+2026), preenchimento Crail a **100%** de opacidade (botão e texto), indicador `82:2137` elipse 16 × 16 branca, arco de 270°, à esquerda do texto |
| L3 `82:2058` caixa `82:2092` | Pot Pourri `#F6E7E5`, borda Rose Fog `#E2B5B0` 1 px, raio 8, margem 13, espaço 10, ícone 18, texto **"Sem conexão. Verifique a internet da oficina e tente de novo."** El Salva `#923631`, Inter Regular 14 / 19,6, caixa de 66 de altura entre a senha e o botão |
| L4 `82:2098` caixa `82:2131` | mesma caixa e estilo, texto **"Sua sessão expirou. Faça login novamente."**, **acima** do campo Usuário (entre o bloco da marca e o formulário); placeholders "Seu usuário" e "Sua senha" agora em `color/text/placeholder` |
| L1 `82:2023` / L2 `82:2057` | ação da senha com texto visível **"Mostrar"** (a camada se chama "Mostrar senha"), Inter **Medium 13**, Flint |
| P1 `83:712` | indicador `83:752` elipse 36, petro; texto `83:753` **"Carregando sessão…"** (U+2026), Inter Regular 14, Flint, 12 abaixo do indicador; fundo Pampas |
| P2 `83:754` | círculo 72 em `color/grey/91` `#EDE9E4`; ícone 32 (variante 5, Spectra); título "Não foi possível carregar" Barlow Condensed SemiBold **20**, petro; mensagem Inter Regular **14 / 21**, Flint, centralizada, 289 de largura; botões de 328 × 50 empilhados com 12 de espaço, rodapé |
| T1 `83:817` anel `84:786` | retângulo 86 × 58, traço branco 2 px **por dentro**, **raio 10**, 2 px de respiro dentro da célula de 90 × 62; legenda: 12,12:1 sobre petro |

### Não feito nesta sessão (declarado)

- Escudo 84 × 96 de `10:895`: **não exportado** (origem e liberação de uso sem registro; D-21 deixa fora do aceite da F41). Nenhum substituto foi inventado.
- Frame Início: só proposto (I1), sem aprovação.
- Coleção completa do ADR-014 (cores restantes, medidas, raios, espaçamentos, estilos de texto e efeitos): **não criada**; só as 3 variáveis que a F41 aprovou. Nenhum frame além dos listados foi ligado a variável nova.
- Capturas em arquivo: o shell bloqueou o download dos PNGs, então conferi cada frame por `get_screenshot` em linha, sem gravar imagem no repositório.

### Segunda sessão de 16/11 com acesso (ESQUADRO, US-PAR-07, US-PAR-11): variáveis dos 6 tokens, Início aprovado, capturas

Detalhe completo, com valor lido e id por linha, em `docs/design/F41-valores-fpdb8.md` §17. Resumo:

- **Acesso:** `whoami` passou (handle "Leticia Moraes", plano "Time Pessoal" `team::1274094162661077353`, e-mail omitido); `create_session` → `f942924b-db78-4ddd-9c88-84d37812bdd6`. `figma-use` não pôde ser carregado; escrita em passos pequenos, com leitura antes e depois.
- **Coleção `OP-002 Identidade v2` (`89:712`): de 6 para 14 variáveis.** Novas: `primitive/grey91` `92:761` (`#EDE9E4`), `primitive/spectra` `92:762` (`#33575D`), `color/surface/neutral` `92:763`, `color/icon/state` `92:764`, `size/stateIcon` `92:765` (72), `iconSize/alert` `92:766` (32), `radius/tabFocus` `92:767` (10), `layout/stateActionsMaxWidth` `92:768` (328). Estilo de texto novo `OP-002/stateTitle` (Barlow Condensed SemiBold 20). Os 6 tokens que o ORLA criou no código (`neutral`, `icon.state`, `stateIcon`, `stateTitle`, `tabFocus`, `stateActionsMaxWidth`) agora existem no Figma com o valor do `tokens.ts`; `iconSize/alert` entra porque o Início I1 e o P2 usam o ícone de 32.
- **Ligações (conferidas por `get_variable_defs`):** P2 `83:763` (fundo e 72 × 72), `83:764` (32 e traço Spectra), `83:767` (estilo), `83:770` e `83:815` (largura 328); I1 `89:979`, `89:980`, `89:983`; T1 anel `84:786` (raio 10). Raio dos círculos fica em 36 sem variável (ligá-lo à variável de 72 foi um erro meu e foi desfeito na mesma sessão).
- **Início I1 `89:971`:** **aprovado pela pessoa em 16/11**; entra na lista viva de nós aprovados (a D-20 cai). Lido por valor; o código diverge em I-1 a I-6 (círculo, ícone 32, título 20 Barlow, mensagem 14 / 21, espaços 16 e 10).
- **Releitura por valor de L2, L3, L4:** textos e caixas batem com o código; L2 tem a diferença R-11 (indicador a 6,5 do texto, texto centralizado, contra `gap` 8 no código).
- **Capturas:** 15 PNGs dos frames de Login, Perfil, diálogo, tab bar e Início em `docs/design/f41-capturas/final-2026-11-16/` (todas abaixo de 100 KB; só lado Figma, sem app).
- **Não feito:** escudo (D-21), restante da tabela do ADR-014 (~70 linhas) e rótulos "proposto" dos frames L1 a L4, P1, P2, T1, T2 e I1, ainda no texto de cada frame.

### Terceira sessão de 16/11 com acesso (ESQUADRO, US-PAR-07, US-PAR-11): 2 variáveis, R-11, I1 e L2 relidos, lista fechada

Detalhe completo em `docs/design/F41-valores-fpdb8.md` §19. Resumo:

- **Acesso:** `whoami` passou (handle "Leticia Moraes", plano "Time Pessoal" `team::1274094162661077353`, e-mail omitido); `create_session` → `82501eec-57a2-4d20-be22-fcb0a288a02d`. `figma-use` não pôde ser carregado; escrita em passos pequenos, com leitura antes e depois.
- **Coleção `OP-002 Identidade v2` (`89:712`): de 14 para 16 variáveis.** Novas: `layout/stateMessageMaxWidth` `94:712` (289) e `size/loadingIndicator` `94:713` (16), escopo só largura e altura. Ligadas a `83:769` e `89:985` (largura) e a `82:2137` (largura e altura); lidas de volta por `get_variable_defs` em `89:971`, `83:754` e `82:2024`.
- **R-11 decidida a favor do código (6 = `spacing.s6`):** o indicador `82:2137` do L2 foi movido de x 102 para 102,5, deixando 6 até o texto "Entrando…" (antes 6,5). PNG do L2 reexportado.
- **Releitura:** I1 e L2 batem com o código `3c8df54` e `7f9db9f` (I-1 a I-6 fechadas).
- **Confirmado no arquivo:** o Perfil `10:3842` não desenha tab bar; T2 a 50%, T1 com anel 86 × 58 raio 10 branco; `20:1102` e `20:1340` desenham um item selecionado, que o código não renderiza (P-01, aguarda a pessoa).
- **Achado novo, P2 `83:754`:** gaps 16 e 10 (código 24 e 8), botões ancorados na base com 12 entre eles (código 10, agrupados com a mensagem). R-12, R-13 e R-14, do lado do código.
- Nenhum frame fora de Login, Perfil, diálogo, tab bar e Início foi editado.

### Quarta sessão de 17/11 com acesso (ESQUADRO, US-PAR-07, US-PAR-11): R-15, O-1 a O-3, anotação da tab bar, escudo e capturas

Detalhe completo, com valor lido e id por linha, em `docs/design/F41-valores-fpdb8.md` §20. Resumo:

- **Acesso:** `whoami` passou (handle "Leticia Moraes", plano "Time Pessoal" `team::1274094162661077353`, e-mail omitido); `create_session` → `11c14d87-2e3a-4429-be87-0133cebb0a28`. `download_assets` foi **negado** ("Claude requested permissions to use mcp__figma-remote__download_assets, but you haven't granted it yet."); não repeti e usei `get_screenshot` e `exportAsync`. `figma-use` não pôde ser carregado.
- **Achado de processo:** ao chegar, encontrei no arquivo, **sem registro** neste documento, a variável `color/surface/skeleton` `98:713` (alias de `primitive/slate100` `98:712` = `#F1F5F9`) ligada ao fundo dos campos do L2 (`82:2042`, `82:2047`), e o texto "Mostrar" `98:714` no campo Senha do `10:936`. A edição é de depois da sessão da §19 (que registrou só `94:712` e `94:713`); não sei quem fez. Registrei o estado lido por valor e **não alterei nenhum dos dois**.
- **R-15 (L2) e O-2 (`10:936`):** lidos por valor, batem com o código; PNGs reexportados (L2 `2aa84cf0…`, `10:936` `edbf416b…`). A coleção `OP-002 Identidade v2` (`89:712`) tem hoje **18 variáveis** (lido por `use_figma`): as 16 da §19 mais `primitive/slate100` `98:712` (escopo "todos") e `color/surface/skeleton` `98:713` (escopo só preenchimento de quadro e de forma).
- **Anotação nativa "estado futuro"** gravada em `20:1102` e `20:1340` (P-01: "não se aplica ainda"), lida de volta. Não aparece nos PNGs (hashes idênticos).
- **Escudo:** nó `10:906` (`variant=1`, 84 × 96) exportado em PNG 1x, 2x e 3x (RGBA) e SVG para `docs/design/f41-ativos/escudo/`. Autoria e licença: **sem registro no arquivo**; S-2 segue sem resposta da pessoa.
- **Capturas:** 15 frames aprovados reexportados em `docs/design/f41-capturas/final-2026-11-16/`; 13 com hash idêntico, 2 mudaram (L2 e `10:936`).
- **Não feito:** ligar variável a `size/avatar` e `typography/dialogMessage`; restante da tabela do ADR-014; rótulos "proposto" dos frames L1 a L4, P1, P2, T1, T2 e I1 (o texto de cada frame ainda diz "proposto").

## Páginas

### `F24 · Wireframe baixa fidelidade`
Wireframe de baixa fidelidade das 24 telas da Feature F24, a partir da
especificação em `docs/design/F24-wireframe-baixa-fidelidade.md`. Conteúdo
fictício (seção 5 daquela spec), sem nenhum dado real da oficina.

**Organização**: cada tela ocupa uma linha (offset vertical de 1800 px por
tela, na ordem 01 a 24); cada estado aplicável ocupa uma coluna (offset
horizontal de 420 px: Vazio, Carregando, Erro de rede, Erro de validação,
Preenchido). Frame mobile fixo em 360 px de largura, altura dinâmica
conforme o conteúdo de cada tela (lista ou formulário mais longo = frame mais
alto, representando rolagem).

**Nomenclatura de frame**: `[nº da tela] Nome da tela / Estado` — ex.:
`03 Clientes · lista / Vazio`. A tela 24 (Financeiro · lançamentos), por
reunir lista e formulário de lançamento manual na mesma tela, tem os estados
"Preenchido" desdobrados em dois frames (`Preenchido (lista)` e
`Preenchido (formulário)`) e os estados de erro de rede/validação
identificados com o sufixo `(lista)`/`(formulário)`, mantendo cada frame
identificável pelo nome (US-DES-01).

**94 frames no total** (93 células da matriz de cobertura da seção 7 da spec
+ 1 frame extra para desdobrar "24 · Preenchido" em lista e formulário).
Nenhuma célula "—" da matriz (vazio ou erro de validação não aplicável a uma
tela) virou frame — confirmado contra a matriz antes de fechar a entrega.

**Padrões de acessibilidade aplicados em todos os frames** (US-DES-03):
- Todo campo tem rótulo de texto visível acima da caixa (nunca só
  placeholder).
- Campo somente leitura é sinalizado no próprio rótulo ("(somente leitura)")
  e com fundo diferenciado.
- Todo erro de campo é texto ("! mensagem") abaixo do campo, nunca só borda
  vermelha — a borda vermelha acompanha o texto, não substitui.
- Estado "Estoque baixo" (tela 13) e badges de status (perfil, parcela) usam
  ícone/símbolo + texto, nunca só cor.
- Segmented control (Catálogo e Financeiro, seção 4.6 da spec) marca a aba
  ativa com negrito + sublinhado, as duas opções sempre com rótulo visível.
- Toda tela carrega uma legenda final (itálico, cinza) com a ordem de foco
  e/ou o texto que o leitor de tela deve anunciar ao entrar no estado
  (loading e erro de rede), e a nota "N/A" quando um estado da matriz não se
  aplica àquela tela.
- Estado de erro de rede segue padrão único nas 24 telas: ícone de alerta +
  "Não foi possível carregar" + "Verifique sua conexão e tente novamente" +
  botão "Tentar novamente".

## Pendência conhecida (registrar para CRIVO)
Não revisei célula por célula com zoom todas as 94 telas após a montagem —
validei visualmente por amostragem (8 telas de tipos diferentes: formulário
simples, formulário longo multi-seção, lista com ação secundária, lista com
segmented control, detalhe com histórico, e os três estados de erro) mais a
conferência estrutural via `get_metadata` (nomes das 94 frames contra a
matriz da spec). Não é uma verificação exaustiva de todas as 94 telas
individualmente — registrado como o que foi checado de fato, não suposto.

## Fechamento de resíduos (2026-11-07, ESQUADRO)

A pedido do REGENTE, reli o arquivo real (não só esta spec) com `get_metadata`
sobre a página inteira (118 frames: 94 de tela/estado + 24 popups novos) e
achei três resíduos reais, confirmados por XML antes de qualquer correção —
não presumidos:

1. **US-DES-13 violado em 24 telas**: o estado "Erro de rede" tinha sido
   construído como **tela cheia substituindo o conteúdo** (só ícone + título +
   texto + botão sobre fundo branco), e não como popup sobre a tela, como a
   Premissa 5 e o US-DES-13 exigem. Corrigido nas 24 telas: cada frame "Erro
   de rede" agora traz o conteúdo de fundo da própria tela (clonado do estado
   "Carregando" correspondente, mesma estrutura/skeleton), uma sobreposição
   escurecida (preto a 50% de opacidade) e um cartão modal centralizado
   (branco, cantos arredondados, sombra) com o ícone, "Não foi possível
   carregar", "Verifique sua conexão e tente novamente." e o botão "Tentar
   novamente" — mantendo o conteúdo de fundo visível, porém inativo. A legenda
   de leitor de tela foi reescrita por tela ("Erro ao carregar [nome da
   tela]"), com um fundo sutil atrás dela para manter contraste de leitura
   sobre o conteúdo esmaecido (necessário sobretudo na tela 18, formulário
   mais alto que as demais, 826 px).
2. **US-DES-12 violado em 47 textos**: mensagens de erro (banners de erro de
   rede dentro de formulários e mensagens de erro de validação por campo)
   começavam com `"! "`, contra a regra explícita de não iniciar com `"!"`.
   Removido o prefixo nos 47 nós de texto, mantendo o conteúdo da mensagem.
3. **US-DES-11 violado em 17 textos**: placeholder de busca usava o emoji
   `🔍` ("🔍 Buscar cliente" etc., 9 ocorrências em Clientes/Serviços/Peças) e
   a alternância "Ativo" usava o emoji `🟢` ("🟢 Ativo", 8 ocorrências em
   Serviços e Peças editar). Removidos os dois emojis, mantendo só o texto
   (o rótulo "Busca" acima do campo e o texto "Ativo" já cumpriam a função,
   sem depender do emoji).

**Como foi verificado**: script Python sobre o XML de `get_metadata` (salvo
localmente) para localizar e contar cada ocorrência antes de corrigir;
correção aplicada via `use_figma` (API de plugin) node a node, usando os ids
reais; nova varredura completa do XML após a correção confirmando 0
ocorrências residuais de `"! "` no início de texto e 0 ocorrências de emoji
colorido (faixa Unicode de pictogramas), com os 94 frames de tela/estado
preservados (nenhum apagado) e 24 popups novos (118 frames no total). Validado
visualmente com `get_screenshot` em 5 telas (Login erro de rede, Clientes
lista erro de rede, Peças lista erro de rede, OS criar erro de rede — a mais
alta/complexa — e Login erro de validação, para confirmar que a correção do
"!" não quebrou a leitura da mensagem).

**O símbolo `⚠`** (ícone de alerta, presente em todos os estados de erro)
foi mantido: é um glifo de aviso (dingbat), não um emoji colorido, e já era a
decisão de design registrada para representar "ícone de alerta" nesta etapa
de baixa fidelidade, sem ícone vetorial.

**Pendência que segue de pé, não coberta por este fechamento**: a tela 18
(OS · criar, erro de rede) ainda tem um leve bleed visual de 1-2 px de
conteúdo esmaecido nas bordas do fundo de contraste da legenda, por ser a
única tela mais alta que o padrão (826 px vs. 800 px) com seções muito
compactas; não afeta a leitura da legenda nem é uma violação de critério de
aceitação, registrado aqui como polimento visual menor para quando a F24
virar protótipo de alta fidelidade.

### `F25 · Protótipo alta fidelidade` (2026-11-07, ESQUADRO)

Protótipo navegável de alta fidelidade das telas **01 Login** e **02 Perfil**,
a partir de `docs/product/F25-prototipo-login-perfil.md` (critérios
US-PROTO-LGN-01 a 10, texto e dado fictício fixados na seção 8 daquele PRD) e
reaproveitando a estrutura/coordenadas do wireframe F24 (frames `3:3`, `3:15`,
`3:29`, `3:45`, `3:58`, `3:66`, `3:79` da página anterior), com os tokens
petro/primary aplicados por cima.

**Página**: `28:2`. **9 frames**, grade 360×800, offset horizontal 420 px por
estado (linha Login em y=0, linha Perfil em y=1800, mesma convenção da F24):

| Frame | id | Observação |
|---|---|---|
| 01 Login / Vazio (pós-logout) | `29:2` | Campos vazios; novo em relação à F24 (necessário como destino do logout, US-PROTO-LGN-10) |
| 01 Login / Carregando | `29:20` | Campos desabilitados (fundo skeleton), spinner no botão |
| 01 Login / Erro de rede | `29:35` | Popup sobre o conteúdo esmaecido (mesmo padrão corrigido na F24) |
| 01 Login / Erro de validação | `29:56` | Banner de credencial + erro por campo |
| 01 Login / Preenchido | `29:79` | Com anel de foco ilustrado no botão "Entrar" |
| 02 Perfil / Carregando | `33:2` | Skeleton nos dados; "Sair" visível com opacidade reduzida |
| 02 Perfil / Erro de rede | `33:14` | Popup; "Sair" fora da área esmaecida, sempre acessível |
| 02 Perfil / Preenchido | `33:33` | Com anel de foco ilustrado no botão "Sair" |
| 02 Perfil / Confirmar saída | `33:49` | Novo nesta feature (US-PROTO-LGN-10): tela cheia com fundo de Perfil esmaecido + diálogo central "Deseja realmente sair?" |

Não há frame "02 Perfil / Erro de validação" nem "Vazio" (Perfil sempre tem
usuário logado, sem formulário) — ausência já prevista e aceita pelo
US-PROTO-LGN-02.

**Tokens (Figma Variables, coleção `OP-002 Tokens de cor`, id
`VariableCollectionId:28:3`)**: implementados em dois níveis — primitivo e
semântico (o nível "componente" da convenção da casa foi absorvido no
semântico por limite de tempo desta entrega; registrado como simplificação,
não omissão silenciosa).

Primitivos: `primitive/color/petro-900` (`#1E3A3F`), `primary-600`
(`#B5453D`), `white` (`#FFFFFF`) — os três do briefing/PRD — mais quatro
introduzidos por mim para cobrir texto secundário, bordas e fundo de
skeleton/overlay (Dúvida 2 do PRD F25, seção 5.2): `slate-700` (`#334155`),
`slate-500` (`#64748B`), `slate-200` (`#E2E8F0`), `slate-100` (`#F1F5F9`),
`overlay-scrim` (`#000000` a 50%).

Semânticos (alias para os primitivos): `color/surface/default`,
`/skeleton`, `/brand`, `/overlay`; `color/text/primary`, `/onBrand`,
`/secondary`, `/onPrimaryAction`, `/error` (reaproveita `primary-600` — não
criei uma cor de erro nova, decisão deliberada para não introduzir um tom sem
contraste calculado); `color/border/default`, `/skeleton`;
`color/action/primary/background`; `color/focus/ring` (petro),
`/ring-offset` (branco).

**Contraste verificado por mim** (fórmula de luminância relativa WCAG, mesmo
método da Premissa 5 do PRD), para os quatro tokens novos usados em texto ou
borda:

| Combinação | Razão | Uso | Resultado |
|---|---|---|---|
| `slate-700` sobre branco | 10,35:1 | texto secundário (rótulo, e-mail, legenda) | passa AA (texto normal) |
| `slate-500` sobre branco | 4,76:1 | borda de campo (não-texto, mínimo 3:1) | passa |
| `petro-900` sobre `primary-600` | 2,24:1 | — descartado como anel de foco direto sobre botão | não usado isoladamente por isso |
| branco sobre `primary-600` | 5,41:1 (igual à Premissa 5) | halo do anel de foco sobre o botão | passa |

**Anel de foco**: por `petro` sozinho não ter contraste suficiente sobre o
botão `primary` (2,24:1, tabela acima), usei um anel duplo — 2 px `petro`
(anel externo) + 2 px branco (halo entre o anel e o elemento) — padrão comum
de indicador de foco acessível que garante ≥3:1 tanto sobre fundo branco
(petro a 12,1:1) quanto sobre o botão primary (branco a 5,4:1). Ilustrado
nos frames "01 Login / Preenchido" (botão Entrar) e "02 Perfil / Preenchido"
(botão Sair); a legenda de cada frame descreve a ordem de foco completa.

**Navegação (modo Prototype)**: 10 reações `ON_CLICK` → `NAVIGATE` com
transição Smart Animate, configuradas via `setReactionsAsync` e **relidas por
mim depois de gravadas** (não presumi que a gravação funcionou):

| Origem | Ação | Destino |
|---|---|---|
| Login Vazio (`29:16`) | Entrar | Login Carregando (`29:20`) |
| Login Erro de validação (`29:75`) | Entrar | Login Carregando (`29:20`) |
| Login Erro de rede, popup (`29:52`) | Tentar novamente | Login Carregando (`29:20`) |
| **Login Preenchido (`29:93`)** | **Entrar** | **Perfil Preenchido (`33:33`)** |
| Perfil Erro de rede, popup (`33:27`) | Tentar novamente | Perfil Carregando (`33:2`) |
| Perfil Erro de rede (`33:29`) | Sair | Confirmar saída (`33:49`) |
| Perfil Carregando (`33:10`) | Sair | Confirmar saída (`33:49`) |
| **Perfil Preenchido (`33:43`)** | **Sair** | **Confirmar saída (`33:49`)** |
| **Confirmar saída (`33:65`)** | **Cancelar** | **Perfil Preenchido (`33:33`)**, sem encerrar sessão |
| **Confirmar saída (`33:67`)** | **Sair (confirmar)** | **Login Vazio (`29:2`)** |

As cinco linhas em negrito são os caminhos exigidos literalmente pelo PRD
(US-PROTO-LGN-03 e US-PROTO-LGN-10); as demais (retry de carregamento) são
reforço de fidelidade ao wireframe, não exigência explícita do Gherkin.
Nenhuma tela fica órfã: Perfil só é alcançável a partir de Login Preenchido,
e isso está cumprido. Ponto de partida do fluxo (`flowStartingPoints`)
marcado em "01 Login / Vazio".

**Decisão de escopo não coberta pelo Gherkin, registrada para CRIVO avaliar**:
o botão "mostrar/ocultar senha" (ícone de olho, alvo de toque 44×44) não tem
reação de navegação — é uma interação local (alternar máscara do campo), não
uma navegação entre telas. Interpretei "ação clicável" do US-PROTO-LGN-03
como as ações que mudam de tela (Entrar, Sair, Tentar novamente, Cancelar,
Confirmar), não todo elemento tocável do formulário. Se CRIVO ou BUSSOLA
discordarem dessa leitura, é ajuste pequeno (criar um frame alternativo de
"senha visível" e uma reação local), não revisão estrutural.

**Decisões de copy (Dúvida 3 do PRD F25)**: mantive "Sair" como rótulo do
botão de confirmação dentro do diálogo (em vez de "Confirmar saída"), igual
ao botão que abre o diálogo — distinguidos por posição (sempre a segunda
ação, com `primary`, contra "Cancelar" em `secondary`/outline à esquerda/
acima) e pelo contexto do diálogo, não por texto diferente. Acho que isso é
suficientemente claro, mas é decisão minha, não imposição do PRD; BUSSOLA
pode pedir "Confirmar saída" na revisão sem implicar retrabalho estrutural.

**O que eu verifiquei de fato, e o que não pude verificar**:
- Chamei `get_metadata` depois de cada etapa de construção e confirmei a
  árvore de nós esperada (nenhum frame perdido, nenhum node duplicado) antes
  de seguir para a etapa seguinte.
- Tirei `get_screenshot` das 9 telas (não só amostragem) e look visual
  bate com o esperado: tokens aplicados, popups sobre conteúdo esmaecido
  (não tela cheia), "Sair" visível fora da área do popup em Perfil/Erro de
  rede, anel de foco duplo visível nos dois botões primários ilustrados.
- Configurei as 10 reações via `setReactionsAsync` e **reli cada uma com
  `node.reactions`** depois de gravar, confirmando `destinationId`,
  `navigation: "NAVIGATE"` e o trigger `ON_CLICK` exatamente como pretendido
  — não presumi que a chamada tinha funcionado só porque não lançou erro.
- **Não verifiquei** o clique real em modo Present/Play (não tenho navegador
  interativo nesta sessão): a confirmação de que a transição "funciona" ao
  vivo, com a animação e o teclado/leitor de tela reais, depende de alguém
  abrir o link do Figma em modo de apresentação. O que relato é: os dados de
  reação estão gravados e corretos na árvore do documento, lidos de volta por
  mim.
- Calculei o contraste dos quatro tokens novos (tabela acima) pela mesma
  fórmula da Premissa 5 do PRD — não usei uma ferramenta externa de
  contraste como segunda fonte; se BUSSOLA/CRIVO quiserem conferir com outra
  ferramenta, é bem-vindo.
- Não testei leitor de tela real (VoiceOver/TalkBack) sobre o protótipo — as
  legendas de cada frame descrevem o que o leitor de tela *deveria* anunciar
  (mesma convenção da F24), não uma gravação de um teste real, porque o
  protótipo Figma não tem semântica de acessibilidade executável (isso só
  existe depois da F30, no app real).

**Próximo passo**: handoff para CRIVO conferir US-PROTO-LGN-01 a 04 e 08 a
10 contra este arquivo; BUSSOLA decide a aprovação/reprovação formal na
tabela de registro de execução do PRD F25 (US-PROTO-LGN-05/06), incluindo
decidir as duas divergências de escopo/copy registradas acima.

#### Correção F38 — X de fechar e ícone de olho (2026-11-12, ESQUADRO)

A pedido direto do comandante, reaplicados no protótipo F25 os dois padrões
novos de UI da F38 (botão X em popup, ícone de olho em campo de senha),
restritos ao recorte que a instrução pediu: popup de erro de login e
confirmação de logout. `whoami` confirmado sem bloqueio antes de qualquer
leitura ou edição (handle "Leticia Moraes", plano `team::1274094162661077353`).

**US-POP-06 — Popup de erro de login (`29:35` → `29:48`)**: adicionado
`Alvo de toque · Fechar (44×44)` (`79:2`, retângulo invisível, mesmo padrão
do alvo de toque do olho) com um ícone X de dois traços (`79:3`/`79:4`,
`color/text/secondary`, 1,5 px, mesmo estilo do contorno do olho) no canto
superior direito. Para abrir espaço sem sobrepor o ícone de alerta, todo o
conteúdo do popup (`29:49` a `29:53`) foi deslocado 44 px para baixo e a
altura do popup cresceu de 206 para 250 px; o frame do popup subiu 44 px
(`y` 297→253) para manter a borda inferior exatamente onde estava (503 px),
sem mexer na legenda de leitor de tela abaixo. Nenhum texto, botão ou cor
existente foi alterado — só reposicionado. Legenda (`29:55`) reescrita para
descrever o novo controle e a ordem de foco (Fechar → Tentar novamente).

**US-POP-07 — Confirmação de logout (`33:49` → `33:62`)**: mesmo padrão,
ids `79:5`/`79:6`/`79:7`. Conteúdo do diálogo (`33:63` a `33:68`) deslocado
44 px para baixo, altura 192→236 px, frame subiu 44 px (`y` 304→260,
borda inferior mantida em 496 px). Cancelar (`33:65`/`33:66`) e Sair/confirmar
(`33:67`/`33:68`) preservados sem nenhuma alteração de posição relativa,
texto ou cor — o X é ação adicional, não substitui nenhum botão. Legenda
(`33:70`) reescrita: ordem de foco passa a ser Fechar (X) → título →
mensagem → Cancelar → Sair, com o X documentado como equivalente a
"Cancelar" (fecha sem encerrar sessão).

**US-PWD-06 — Ícone de olho**: reli a página inteira (`28:2`) antes de
mexer e confirmei que o ícone de olho **já existia** nos três frames de
Login com campo de senha (`29:2`, `29:56`, `29:79` — "Olho · contorno" +
"Olho · pupila" + "Olho · barra (ocultar)", construídos desde a criação
original da F25 em 2026-11-07, antes mesmo da F38 existir). Ou seja, o
código mobile usava texto "mostrar senha" até a F38 corrigir, mas o Figma
já estava correto nesse ponto — não precisei adicionar o ícone fechado,
só o estado aberto que faltava.

Criei o frame `80:2` ("Anotação · olho aberto (variante US-PWD-06)"),
360×256, posicionado em `x=1680, y=900` (coluna de Login, na faixa vazia
entre a linha de Login e a linha de Perfil, sem sobrepor nenhum frame
existente). Contém o ícone de olho aberto (sem a barra — `olhoContorno`/
`olhoPupila` sem o traço "ocultar"), o alvo de toque 44×44 e o texto do
nome acessível no estado ativo ("Ocultar senha").

> **Atualização 2026-11-12 (rodada 2, abaixo):** o conflito descrito neste
> parágrafo foi decidido por BUSSOLA (US-PWD-06 prevalece, só no frame `80:2`,
> com senha fictícia) e o frame `80:2` foi refeito. O texto original fica como
> histórico.

**Conflito que encontrei e não resolvi sozinho**: o PRD do F25
(`docs/product/F25-prototipo-login-perfil.md`, §8) já fixa, como decisão
aprovada, que a senha "nunca" aparece como string literal visível no frame,
"mesmo no estado Preenchido" — só mascarada/pontos. A US-PWD-06 da F38 pede
literalmente uma variante "mostrando o olho aberto **com a senha em texto
claro**". As duas instruções se contradizem. Não escolhi uma por conta
própria: implementei a troca de ícone e de nome acessível (que não conflita
com nada) e documentei o impasse na própria nota do frame `80:2`, pedindo
que BUSSOLA decida qual decisão prevalece antes de eu desenhar a senha em
texto legível de fato.

**O que verifiquei**: `get_metadata` antes e depois de cada edição (nenhum
nó existente apagado, ids antigos preservados); `get_screenshot` dos três
frames (`29:35`, `33:49`, `80:2`) depois de cada etapa, conferindo que não
há sobreposição de texto, que os botões Cancelar/Sair/Tentar novamente
continuam legíveis e sem alteração visual além da nova posição, e que o
X não é cortado pelo canto arredondado do popup. Cores do X e do olho
aberto lidas com `boundVariables` antes de criar (herdadas de
`color/text/secondary`, `VariableID:28:18`), não digitadas de cabeça —
mesmo token já usado no ícone de olho fechado.

**Fora desta rodada** (resolvido na rodada 2, abaixo): o retrofit do X nos
24 frames de "Erro de rede" do F24 e do olho no Login do F24.

#### Correção F38 — rodada 2 (2026-11-12, ESQUADRO)

`whoami` sem bloqueio; sessão Figma aberta. Reli a página `28:2` e a página
F24 (`3:2`) com `get_metadata`/`use_figma` somente leitura antes de editar, e
conferi `29:35`, `33:49` e `80:2` com `get_screenshot` (não aceitei o relato
da rodada 1 sem ver).

**O que a leitura real mostrou (defeitos da rodada 1, corrigidos)**
- O ícone de olho dos 3 frames de Login do F25 (`29:2`, `29:56`, `29:79`)
  estava na borda direita do campo, com a barra de "ocultar" torta, e o alvo
  de toque de 44×44 (x 320–364) **passava da largura do quadro (360)**.
  Reposicionado dentro do campo: alvo em x=300 (borda direita em 344), olho
  centralizado no alvo, barra diagonal centralizada no olho. Mesmos nós,
  mesmos ids (`29:12–29:15`, `29:70–29:73`, `29:89–29:92`).
- O popup de erro de rede do Perfil no F25 (`33:23`) **não tinha X**, embora
  o app use o mesmo componente de popup, com X, na tela de Perfil. Aplicado o
  mesmo tratamento do `29:48`: conteúdo deslocado 44 px, popup 206→250 px de
  altura, frame subiu 44 px (borda inferior mantida em 503). Novo X: alvo
  `85:2`, traços `85:3`/`85:4`. Legenda `33:32` reescrita (foco abre em
  "Fechar"; "Sair" continua visível e tocável).

**US-PWD-06 — frame `80:2` refeito.** BUSSOLA decidiu o conflito do §8: a
senha em texto claro aparece **só neste frame**, com a string fictícia
`senha-exemplo` (não é a senha do seed nem credencial real); nos demais
frames continua mascarada. O frame agora mostra o campo "Senha" completo
(`83:2`–`83:4`), o olho aberto dentro do campo (`83:5`–`83:7`, alvo 44×44) e
o texto do nome acessível ("Ocultar senha" / padrão "Mostrar senha"). Frame
360×315, mesma posição (x=1680, y=900). Nota `80:9` reescrita com a decisão.

**US-POP-08 — X nos popups do F24.** Os 24 frames "Erro de rede" são popups
de fato (um por tela, 01 a 24). Em cada um adicionei, dentro do frame
`Popup · Erro de rede ou carregamento`, um alvo `Alvo de toque · Fechar
(44×44)` (invisível, x=240, y=6) e um vetor `Botão Fechar · X` (14×14, traço
1,5 px, cor `#1C1C1C` da própria tela). Sem deslocar nenhum conteúdo: o X fica
ao lado do ícone de alerta, que é centralizado. Legenda de cada frame
reescrita: "Foco inicial no X "Fechar" (canto superior direito do popup); Tab
segue para "Tentar novamente"." e, onde o texto cresceu, o fundo da legenda
foi redimensionado junto. Frames de erro como mensagem inline (Erro de
validação) **não foram tocados**, exceto o Login (item seguinte, que é sobre
o olho, não sobre o X).

**US-PWD-07 — olho no Login do F24.** Dois frames do Login têm campo de
senha interativo: `3:45` (Preenchido) e `3:29` (Erro de validação). Em ambos
o olho fechado (alvo 44×44 em x=300, olho + barra de ocultar) está dentro do
campo. Em `3:45` removi a legenda solta `Botão "Mostrar senha" / "Ocultar
senha" ao lado` (o texto que a US manda trocar por ícone) e passei a regra
para a legenda de foco (`3:57`). `3:3` (Carregando) e `3:15` (Erro de rede)
ficam sem o controle porque o campo está desabilitado, igual ao F25.
Divergência de forma: no F24 o olho é preto/cinza do wireframe, não o token
`color/text/secondary` (o F24 não usa variáveis).

**Verificado por varredura (script `use_figma`, saída lida):** 94 frames no
F24 (nenhum criado nem apagado); 24 popups com X; 24 alvos de 44×44; 0 X fora
de popup; 0 alvos fora do popup; 0 frame "Erro de rede" sem X; 0 frame com X
que não seja "Erro de rede"; F25 com X em 3 popups (`29:48`, `33:23`, `33:62`).

**Screenshots** (lidos um a um, em `docs/design/screenshots/F38/`):

| Arquivo | Nó | O que mostra |
|---|---|---|
| `f25-29-35-login-erro-de-rede.png` | `29:35` | X no popup de erro de login (US-POP-06) |
| `f25-33-49-confirmar-saida.png` | `33:49` | X + Cancelar + Sair (US-POP-07) |
| `f25-33-14-perfil-erro-de-rede.png` | `33:14` | X no popup de erro do Perfil |
| `f25-29-79-login-preenchido.png` | `29:79` | olho fechado dentro do campo, anel de foco no botão |
| `f25-80-2-olho-aberto.png` | `80:2` | olho aberto, senha fictícia, "Ocultar senha" (US-PWD-06) |
| `f24-3-15-login-erro-de-rede.png` | `3:15` | X no popup do F24 (US-POP-08) |
| `f24-8-278-os-criar-erro-de-rede.png` | `8:278` | X na tela mais alta (826 px) |
| `f24-3-45-login-preenchido.png` | `3:45` | olho no Login F24 (US-PWD-07) |
| `f24-3-29-login-erro-validacao.png` | `3:29` | olho com erro de validação |

**O que não verifiquei**: só olhei por screenshot os 4 frames do F24 acima
(Login ×3 e OS · criar); nos outros 21 popups confio na varredura
estrutural, não em captura. Não rodei o protótipo em modo Present nem
leitor de tela real (VoiceOver/TalkBack): as legendas dizem o que *deve* ser
anunciado. O "foco volta ao elemento anterior" e o "foco preso no popup"
(US-POP-02/03) são comportamento do app, não do Figma. Atualização ORLA
(2026-11-12): o retorno de foco ao botão que abriu o popup foi implementado
(`useRestoreFocusOnClose`, testado em jest); o foco preso fica por conta do
`Modal` nativo (`accessibilityViewIsModal` no iOS, janela própria no Android)
e **não foi verificado em dispositivo**. A F39 redesenha as mesmas 24 telas: ela precisa
herdar o X e o olho, senão o redesenho os perde.

**Próximo passo**: ORLA confere o app contra estes frames; CRIVO revalida
US-POP-06/07/08 e US-PWD-06/07.

### `F34 · Tab bar alta fidelidade` (2026-11-07, ESQUADRO)

Protótipo de alta fidelidade do Menu principal (tab bar inferior), a partir
dos critérios US-PROTO-MENU-01 a 05 fixados diretamente no briefing da
operação (sem PRD próprio de BUSSOLA — rota desta feature é ESQUADRO → CRIVO).
Reaproveita integralmente os tokens e a coleção de variáveis já criados na
F25 (`VariableCollectionId:28:3`) — nenhum token novo foi criado; onde faltava
um papel semântico (anel de foco sobre fundo escuro), reaproveitei
`color/focus/ring-offset` (branco), que já existia com o valor certo para
esse uso, em vez de criar uma variável nova.

**Página**: `39:2`. **3 frames**, 360×84 cada (grade mobile), offset
horizontal 420 px (mesma convenção F24/F25), com uma legenda de texto
(itálico, `color/text/secondary`) abaixo de cada um:

| Frame | id | O que documenta |
|---|---|---|
| Menu principal / Selecionado (Perfil) · estado real Sprint 01 | `39:3` | Como a tab bar aparece de fato hoje: Perfil é o único item habilitado e já chega selecionado (é a aba de pouso do app) |
| Menu principal / Padrão (Perfil não selecionado) | `39:31` | Variante exigida pelo critério de 3 estados (US-PROTO-MENU-01); documentada por completude de especificação, já que na Sprint 01 Perfil praticamente sempre está selecionado |
| Menu principal / Foco de teclado (Perfil) | `39:58` | Selecionado + anel de foco branco sobreposto (os dois estados coexistem na prática) |

**Ordem fixa dos 5 itens, esquerda → direita, igual nas 3 frames**: Perfil
(habilitado) → Clientes e Veículos → Catálogo → Ordens de Serviço →
Financeiro (os 4 últimos desabilitados, com ícone e rótulo de referência,
sem navegação real — conforme o fora de escopo da feature).

**Layout de cada item**: célula de 72×64 pt/dp (360 ÷ 5), mais 20 pt/dp de
faixa de área segura (home indicator) abaixo, mesma cor do fundo — barra
total 360×84. A célula inteira (72×64) é a área de toque de cada item,
folgada acima do mínimo de 44×44pt (iOS) / 48×48dp (Android) exigido pelo
critério US-PROTO-MENU-03.

**Ícones**: desenhados com formas geométricas simples (retângulo/elipse com
cantos arredondados), no mesmo espírito de referência visual do wireframe
F24 — não são um ícone de produção/SVG importado, são um placeholder
reconhecível (pessoa, carro, caixa, prancheta, gráfico de barras) suficiente
para "ícone de referência" (fora de escopo: ícone final). Ícone preenchido
(fill sólido) nos itens habilitados; ícone em traço (stroke, sem
preenchimento) nos desabilitados — a diferença de estilo do ícone, não só a
cor, é um dos dois sinais exigidos por US-PROTO-MENU-02.

**Estado selecionado (Perfil)**: fundo petro da barra inteira
(`color/surface/brand`) + um "pill" de 56×32 em `color/action/primary/background`
atrás do ícone + ícone e rótulo em `color/text/onPrimaryAction` (branco) +
peso de fonte Semi Bold no rótulo. **Não** usei a cor primary diretamente como
cor de texto/ícone sobre o fundo petro: calculei o contraste de primary
(`#B5453D`) sobre petro (`#1E3A3F`) pela mesma fórmula de luminância relativa
da F25 e deu **≈2,24:1** — não passa AA nem para elemento de UI (mínimo 3:1).
Por isso a cor primary aparece como fundo do pill (com branco em cima, razão
≈5,41:1, já validada na F25), não como cor de texto/ícone isolada — é assim
que o token "primary no ativo" do briefing fica com contraste correto
(US-PROTO-MENU-05).

**Estado padrão/habilitado sem seleção (Perfil)**: ícone preenchido e rótulo
em `color/text/onBrand` (branco) direto sobre petro, sem pill, peso regular —
razão ≈12,1:1 (mesma da F25), passa AA com folga.

**Estado desabilitado (4 itens futuros)**: ícone em traço + rótulo em
`color/text/onBrand`, com opacidade do nó em 60%. Calculei antes de montar
(fórmula de luminância relativa, branco a 60% de opacidade composto sobre o
petro de fundo): resultado **≈5,46:1**, passa AA (mínimo 4,5:1 para texto
normal) com margem — não usei um valor arredondado "de olho"; testei 50%
primeiro (≈4,30:1, não passa) antes de fechar em 60%. Isso cumpre
US-PROTO-MENU-05 também para os itens desabilitados, que o critério exige
explicitamente (diferente do padrão comum de não cobrar contraste de
controle desabilitado).

**Anel de foco**: branco (`color/focus/ring-offset`), 2 px, 2 px de margem
interna da célula — contraste ≈12,1:1 sobre o fundo petro, visível em
qualquer item ao navegar por Tab. Ilustrado no item Perfil no frame "Foco de
teclado"; a legenda do frame descreve que o mesmo anel se aplica a qualquer
item que receba foco.

**Ordem de foco (teclado e leitor de tela)**, anotada na legenda do frame 1,
igual à ordem visual: Perfil → Clientes e Veículos → Catálogo → Ordens de
Serviço → Financeiro (US-PROTO-MENU-04).

**Rótulo acessível (accessibilityLabel/aria-label) e estado anunciado, por
item** (anotado na legenda do frame 1, US-PROTO-MENU-03):
- Perfil — "Perfil, aba selecionada" · role tab, `selected=true`,
  `disabled=false`.
- Clientes e Veículos — "Clientes e Veículos, indisponível nesta versão" ·
  role tab, `disabled=true`, `selected=false`.
- Catálogo — "Catálogo, indisponível nesta versão" · role tab,
  `disabled=true`.
- Ordens de Serviço — "Ordens de Serviço, indisponível nesta versão" · role
  tab, `disabled=true`.
- Financeiro — "Financeiro, indisponível nesta versão" · role tab,
  `disabled=true`.

**Decisão registrada para CRIVO/BUSSOLA confirmarem**: os itens desabilitados
ficam alcançáveis por foco de teclado/leitor de tela (anunciando
"indisponível nesta versão"), em vez de ficarem fora da ordem de tabulação
como é mais comum para controle desabilitado. Optei por isso porque o
próprio critério US-PROTO-MENU-04 pede "ordem de foco" cobrindo os 5 itens
"com indicador de foco visível em cada item", o que só faz sentido se os
desabilitados também puderem receber foco. Não é uma violação de WCAG (um
controle desabilitado-mas-focável que anuncia seu estado é um padrão aceito
para pré-visualizar funcionalidade futura), mas diverge do padrão mais comum
de excluir `disabled` da ordem de tabulação — se CRIVO ou BUSSOLA preferirem
excluir os 4 itens futuros da ordem de foco (deixando só Perfil navegável),
é ajuste pequeno de anotação, não de estrutura visual.

**O que eu verifiquei de fato**:
- Chamei `get_variable_defs` nos frames `39:3` e `39:58` depois de montar e
  confirmei que as cores vieram de variável vinculada (não hex solto): fundo
  petro, pill primary, texto/ícone onBrand e onPrimaryAction, e o anel de
  foco em `color/focus/ring-offset` — os 5 tokens certos, reaproveitados da
  F25.
- Chamei `get_screenshot` dos 3 frames individualmente e do canvas inteiro
  (os 3 lado a lado) em resolução alta; conferi visualmente que os 5 itens
  aparecem na ordem certa nas 3 variantes, que os 4 desabilitados têm o
  mesmo tratamento (traço + opacidade) nas 3, que o pill e o anel de foco
  aparecem só onde esperado, e que não há sobreposição/vazamento de conteúdo
  entre os frames (o `get_metadata` reportou coordenadas relativas estranhas
  para os grupos de ícone — valores negativos grandes — mas conferi por
  captura visual real que a renderização está correta nos 3 frames; registro
  essa discrepância aqui como uma particularidade da ferramenta de leitura de
  metadados com nós agrupados via `figma.group`, não como defeito no arquivo,
  já que o screenshot é a fonte de verdade sobre o que está desenhado).
- Calculei as duas razões de contraste novas desta feature (primary sobre
  petro ≈2,24:1 — descartado; branco a 60% de opacidade sobre petro
  ≈5,46:1 — usado no desabilitado) pela mesma fórmula de luminância relativa
  do WCAG já usada na F25, testando 50% antes de fechar em 60%.

**O que não verifiquei**: não há interação real por teclado/leitor de tela
testada (VoiceOver/TalkBack) — esta é uma especificação visual em Figma, sem
semântica executável; os rótulos acessíveis acima são a anotação de como o
item deve se comportar quando a F33 implementar a tab bar real, não uma
gravação de teste real. Também não configurei reações de navegação
(`ON_CLICK`) neste protótipo — está fora de escopo (critério explícito:
"conteúdo real ou navegação funcional dos itens de módulos futuros" e
"lógica de habilitação dinâmica" ficam para F33); os 3 frames são estados
estáticos lado a lado, não uma sequência clicável.

**Próximo passo**: handoff para CRIVO conferir US-PROTO-MENU-01 a 05 contra
este arquivo (frames `39:3`, `39:31`, `39:58`, página `39:2`).

### F33 · Menu principal de navegação (2026-11-07, ESQUADRO)

Reli a página `39:2` nesta sessão (`get_metadata` + `get_screenshot`) para
confirmar que os 3 frames ainda batem com a descrição acima antes de
especificar a implementação — bateram, sem divergência.

**Nenhuma página/frame novo foi criado nesta feature.** A F33 reaproveita
integralmente os frames `39:3`/`39:31`/`39:58` já aprovados (CRIVO, F34); o
trabalho desta etapa foi de especificação de comportamento (navegação, guard
de sessão, i18n, adaptação responsiva), não de artefato visual novo —
detalhado em `docs/design/F33-especificacao-menu-tabbar.md`.

Decisão registrada: a dúvida §10 do PRD de BUSSOLA (`docs/product/F33-menu-principal-navegacao.md`)
— se falta um frame para o "instante de redirect" de US-MENU-08 — foi
respondida como **não falta**: esse instante é o guard de sessão que já
existe em código (`apps/mobile/app/index.tsx`, implementado na F30), que
nunca chega a montar a tab bar enquanto decide o destino; não é um estado
visual da tab bar em si. Ver seção 2 do documento de especificação para o
raciocínio completo.

**Confirmação pós-implementação (2026-11-09, ESQUADRO)**: reli a página
`39:2` de novo nesta sessão (`whoami` sem bloqueio, `get_metadata`) — os 3
frames (`39:3`, `39:31`, `39:58`) continuam idênticos ao que está descrito
acima, nenhuma mudança desde a F34. Confrontei a spec
(`docs/design/F33-especificacao-menu-tabbar.md`) contra o código real já
implementado por ORLA (`menu-tab-bar.tsx`, `(menu)/_layout.tsx`): bate ponto
a ponto. Detalhe completo, incluindo o gap de verificação de foco em item
desabilitado que fica para CRIVO, na seção 13 do documento de especificação.

### F39 · Redesenho dos wireframes (2026-11-13, ESQUADRO)

**Nenhum nó deste arquivo foi alterado na F39.** A versão nomeada da F24 aprovada, exigida antes de qualquer edição (US-WFR-15), não pôde ser criada: `figma.saveVersionHistoryAsync` respondeu `"saveVersionHistoryAsync" is not a supported API`. Pelo US-WFR-15b, as páginas `3:2`, `28:2` e `39:2` ficaram intactas (a página `3:2` continua com 94 filhos).

Leitura (somente) feita: referência `FPdB8RymAnN81pbKfizdzE` (páginas `20:2131`, `20:2132`, `1:66`), variáveis da coleção `28:3` e amostra da página `3:2`. Resultado, quadro comparativo de tokens, contraste, débito com o F33 e lista de impacto: `docs/design/F39-redesenho-wireframes-navegacao.md`. Achado principal: a paleta de marca da referência (`#1E3A3F`, `#B5453D`) é igual à vigente; mudam neutros, estados, tipografia e forma.

### F41 · Conferência de paridade (2026-11-13, ESQUADRO)

**Rodada 2 (ESQUADRO, 2026-11-13): dois frames foram editados na F41, só no Figma.** Em `39:31` e `39:58` os ícones dos cinco itens estavam com `x` negativo (absoluto da página, fora do frame), então a tab bar saía sem ícone na captura. Somei o `x` do frame a 10 nós (`39:34`, `39:40`, `39:44`, `39:51`, `39:56`, `39:62`, `39:69`, `39:73`, `39:80`, `39:85`); agora x = 28, 98, 171, 244, 316, como em `39:3`. Nenhum outro nó foi alterado; nenhuma variável foi criada ou alterada. Na leitura da coleção `28:3` constam as variáveis numéricas (`font/*`, `border/width/*`, `space/*`, `size/*`) e as cores `color/surface/errorTint` e `color/focus/ring-on-brand`, que a rodada 1 dizia não existirem (autor e data desconhecidos). Faltam `color/text/placeholder` e `color/border/divider`, que aguardam decisão. Detalhes: `docs/design/F41-conferencia-paridade.md` §12.

**Rodada 1 (ESQUADRO, 2026-11-13): nenhum nó foi alterado.** `whoami` respondeu sem bloqueio. Leitura (somente) das páginas `28:2` e `39:2` e dos frames `29:2`, `29:20`, `29:35`, `29:56`, `29:79`, `33:2`, `33:14`, `33:33`, `33:49`, `39:3`, `39:31`, `39:58`, com 12 capturas em `docs/design/f41-capturas/`. Lista de divergências (28 reais, 3 de plataforma), contraste e decisões pendentes da pessoa: `docs/design/F41-conferencia-paridade.md`. As capturas do app no aparelho não foram feitas (aparelho e ferramenta de toque indisponíveis). O Figma só será editado nas divergências que a pessoa decidir a favor do código (ex.: ícones da tab bar).

### F40 · Componentes base do app (2026-11-13, ESQUADRO)

**Nenhum nó deste arquivo foi alterado na F40.** Leitura (somente) da página `28:2` (`get_metadata`, `get_screenshot` de `29:79` e `33:33`, `get_variable_defs` de `29:79`). Achado: o código de Login e Perfil não tem a faixa petro, o subtítulo, o avatar nem o ícone de olho que os frames aprovados têm; a correção é da F41. Especificação dos componentes, tokens a acrescentar (sem alterar valor) e matriz de anúncio ao leitor de tela: `docs/design/F40-componentes-base-especificacao.md`. Variáveis numéricas no Figma para os tokens novos ficam pendentes até ORLA commitar os valores e a F41 liberar a linha de base.

### F26 · Protótipo de alta fidelidade de Clientes e Veículos (2026-11-17, ESQUADRO)

Seção nova `106:2097` na página `20:2132` do arquivo de referência `FPdB8RymAnN81pbKfizdzE`: 39 frames de alta fidelidade (33 da entrega inicial mais L7, C7 e os diálogos X1 a X4 da revisão de 17/11), o frame de apoio PF (`117:2636`, cópia do Perfil, destino do Voltar do L5) e a folha de foco (`113:2666`), fluxo iniciado em `109:2402`. Cada frame tem a camada de foco por controle com a ordem numerada. **Aguardando aprovação; a F39 ainda não está aprovada (US-PROTO-CLV-07 aberto).** Nenhum nó fora da seção foi alterado. Detalhe, ids, decisões e o que não foi verificado: `docs/design/F26-prototipo-clientes-veiculos.md`.

### F35 · Especificação das telas de Clientes e Veículos (2026-11-19, ESQUADRO)

Leitura (somente) dos frames F26 da seção `106:2097` (página `20:2132`) por `use_figma` e `get_screenshot`: textos, medidas, cores, tipografia e ordem dos nós das 7 telas. **Nenhum frame do F26 foi alterado.** Para cobrir estados que o F26 não tinha, criei 5 frames novos na seção, numa linha própria em y=8900 (rótulos em y=8876; seção estendida a 10000 de altura): D6 `135:937` (cliente sem veículos), D7 `135:1022` (dados ausentes, "Não informado"), D8 `135:1107` (cliente não encontrado), V6 `135:1144` (veículo não encontrado) e L8 `135:1182` (lista com "Carregar mais"), mais as anotações `136:888–897` com a ordem de foco. São **propostas, aguardando aprovação**; não têm camada de foco desenhada.

Durante a exportação das capturas, a camada "Foco por controle" dos frames F26 ficou oculta e foi **restaurada** na mesma sessão (39 de 39 visíveis, conferido por contagem, não por screenshot).

Achados: o F26 já tinha a lista de veículos no detalhe do cliente (D1); a borda do campo Endereço no E1 `106:2300` usa `#E2DEDA` (1,34:1, reprova 1.4.11) em vez de `border/default`; `#3E6E4A` e `#2C5258` (aviso de sucesso e selos) não têm variável. Especificação completa, mapa de componentes, divergências e o que não foi lido: `docs/design/F35-especificacao-telas-clientes-veiculos.md`. Capturas de referência: `docs/design/f35-capturas/` (44 PNGs).

### F45 · Conferência de paridade e WCAG da Sprint 02 (2026-11-20, ESQUADRO)

Sessão Figma `6d02d9a3-9142-4fde-841c-c791263c3366`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura (`get_metadata` e `use_figma` sem escrita): nenhum nó foi criado, movido ou alterado.** Comparação estática do Figma contra o código; não há captura do app dessas telas. Resultado, divergências N-01 a N-09 e auditoria: `docs/design/F45-conferencia-paridade-wcag-sprint-02.md`.

Correção de registro (N-07): os frames propostos D6 `135:937`, D7 `135:1022`, D8 `135:1107`, V6 `135:1144`, L8 `135:1182` (x 60, 502, 944, 1386, 1828; y 8900) e as anotações `136:888` a `136:897` estão na página `20:2131` "01 — Wireframes", e **não** na seção F26 `106:2097` da página `20:2132`, como o parágrafo da F35 acima diz. A seção F26 tem 130 filhos e nenhum id `135:*` ou `136:*`. Não movi; aguarda decisão da pessoa.

#### F45 rodada 2 · Paridade das 7 telas contra o app no simulador (2026-11-25, ESQUADRO)

Sessão Figma `315e213e-428c-43cc-ac71-9022e1ca7134`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado.**

- **Funcionou:** `get_metadata` (D1 `106:2159`, V2 `109:3030`, E1 `106:2300`), `get_screenshot` (inclusive L1 `106:2098` com a camada de foco ligada) e `get_variable_defs` (título de seção e cabeçalho do D1).
- **Não funcionou:** `get_design_context` (a instrução da ferramenta ficou inacessível) e `use_figma` (não usado: só leitura). Por isso não li código de referência do Figma e as medidas vêm do metadata.
- **Lido nesta rodada:** camada "Foco por controle" do V2 (`120:1449`, ordem 1 Voltar, 2 Editar) e do E1 (`120:1706`, ordem 1 a 8); espaçador `106:2329` e grupo de botões `106:2330` do E1 (botões a 16 pt do fim do corpo); cartão vazio `109:3100` do V2 (textos em x 21, 286 de largura); título de seção `109:3065` com variáveis `font size/15`, `letter spacing/0_9` e `Flint`.
- **Variáveis:** o arquivo mistura semânticas com primitivas geradas (`color/cyan/18` = petro `#1E3A3F`; `color/grey/42` e "Flint" = `#6E6A66`). Não renomeei nem criei variável.
- **App:** 8 capturas do simulador iOS (iPhone 17, 402×874 pt) em `docs/design/f45-capturas/`, comparadas com `docs/design/f35-capturas/`.
- **Resultado:** divergências PA-01 a PA-04 com especificação para a ORLA, cobertura de estados e lacunas de design em `docs/design/F45-auditoria-codigo-i18n-tokens-a11y.md`, seção 7.
- **Não feito:** capturas de carregando, erro, diálogo de descarte e erro de campo no app; leitor de tela; teclado externo; 360×740 exato.

#### F45 rodada 2 · Especificação das correções e revisão das capturas (2026-11-25, ESQUADRO, etapa 4 de 6)

Sessão Figma `86f0a3f5-bb26-4238-8a5a-2d3522946e42`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado.**

- **Lido:** `get_metadata` de D6 `135:937` (362 × 742, x 60, y 8900). A resposta não informa a página-pai, então a correção de registro N-07 (página `20:2131`) vale pela leitura de 2026-11-20 e não foi reconfirmada.
- **Não consegui:** `get_comments` foi negado por permissão, então não verifiquei se a F26 foi aprovada no Figma (continua "aguardando aprovação"). Também não fiz captura em 360 × 740, leitor de tela, teclado externo nem medição de contraste no app renderizado: sem `adb`, `idb`, AVD ou aparelho.
- **Capturas versionadas:** as 8 do app em `docs/design/f45-capturas/` foram abertas e não têm dado pessoal real; a E1 mostra o CPF fictício completo `[CPF fictício com dígito válido, valor omitido]`, que tem dígito válido (recomendação de trocar por valor inválido).
- **Frames novos:** nenhum. As lacunas (criar preenchido, editar vazio, P-12, P-13) estão descritas na seção 6 da especificação e só devem ser desenhadas depois da aprovação da F26.
- **Resultado:** `docs/design/F45-especificacao-design-correcoes-rodada-2.md` (FC-A a FC-E, roteiro de leitor de tela, protocolo 360 × 740, decisões pedidas ao PO).

#### F45 rodada 6 · Paridade tela × estado e auditoria WCAG (2026-11-26, ESQUADRO, etapa 5 de 7)

Sessão Figma `26c4517e-215b-4214-bc05-59efd5875dac`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado.**

- **Lido com `get_screenshot` (exportação para PNG):** L1 `106:2098`, L2 `106:2112`, L4 `109:2402`, L5 `109:2453`, D1 `106:2159`, D2 `109:2507`, D3 `109:2574`, V2 `109:3030`, V3 `109:2651`, V4 `109:2723`, C1 `106:2277`, E1 `106:2300`, N1 `106:2334`, M1 `106:2368`. Capturas em `docs/design/f45-capturas/figma-f26-*`. Os frames chegam com a camada de foco ligada.
- **Pares Figma | app:** 13 em `docs/design/f45-capturas/pares/`. O par E1 não é versionado (CPF válido na captura do app, VG-10).
- **Não consegui:** estados de leitura de editar cliente e editar veículo (não há frame F26 deles), `get_comments` (negado em rodada anterior; aprovação da F26 segue não verificada), leitor de tela e capturas em 360 × 740 (sem aparelho).
- **Resultado:** `docs/design/F45-paridade-tabela-tela-estado-rodada-6.md` (tabela tela × estado, DIV-1 a DIV-9, contraste medido no app, lacunas e decisões pedidas).

#### F45 rodada 7 · Lista de divergências para a ORLA (2026-11-26, ESQUADRO, etapa 5 de 7)

Sessão Figma `fbf9dc0f-6a5c-4616-9287-55de82e03977`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado.**

- **Funcionou:** `whoami`, `get_metadata` de L5 `109:2453` (estrutura igual à da rodada 6; botões a y 433 e 493, longe da tab bar em y 679) e `get_variable_defs` de C1 `106:2277` (`color/red/47` = `#B5453D`, `color/grey/42` = `#6E6A66`, `color/border/default` = `#8c8780`).
- **Não funcionou:** `get_comments` pediu permissão não concedida e não rodou. A aprovação da F26 segue **não verificada**.
- **Resultado:** `docs/design/F45-lista-divergencias-para-orla-rodada-7.md` (contraste de ícone, spinner, borda e foco calculado sobre os tokens; divergências com frame, tela e token; anúncios esperados para o roteiro de aparelho). Sem captura nova, sem leitor de tela.

#### F45 rodada 2 · Conferência dos estados de erro, carregando e descarte (2026-11-25, ESQUADRO, etapa 4 de 6)

Sessão Figma `da323728-dbb7-408b-860a-a43c4422b53c`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado.**

- **Funcionou:** `get_metadata` de L4 `109:2402`, L5 `109:2453`, D3 `109:2574` e X2 `119:976` (a seção F26 inteira estourou o limite de tokens; extraí a lista de frames de primeiro nível do arquivo salvo), `get_screenshot` de L4, L5 e X2 e `get_variable_defs`.
- **Não li:** estrutura de V4 `109:2723`; `get_design_context` (não usado, falhou antes); `get_comments` (negado antes), então a aprovação da F26 segue como "aguardando".
- **Capturas versionadas:** `docs/design/f45-capturas/figma-f26-L4-carregando-109-2402.png`, `figma-f26-L5-erro-109-2453.png`, `figma-f26-X2-descartar-119-976.png` (só frames do Figma, sem dado pessoal real).
- **Resultado:** PA-05 (posição do bloco de erro) e PA-06 (X de fechar do diálogo) em `docs/design/F45-conferencia-paridade-rodada-3.md`.

#### F45 rodada 10 · Capturas sem camada de foco e checklist por tela (2026-11-26, ESQUADRO, etapa 5 de 7)

Sessão Figma `7e202f92-6a7e-4393-b719-45a5ae59b084`, arquivo `FPdB8RymAnN81pbKfizdzE`.

- **Única escrita:** ocultei a camada "Foco por controle (sobreposição de especificação)" nos 37 frames F26 para exportar capturas limpas e **restaurei** em seguida (conferi por leitura: 37 visíveis, 0 ocultas). Nenhum nó foi criado, movido, renomeado ou apagado. Não tive `get_figma_skill` nem a skill `figma-use`; fiz a escrita em passos mínimos.
- **Lido (`use_figma`, só leitura):** textos, fonte, tamanho, cor, borda, ícones e áreas de toque de L1 a L6, D1 a D5, V1 a V5, C1 a C6, E1 a E3, N1 a N5, M1 a M3 e X1 a X4.
- **Capturas:** 37 PNG em `docs/design/f45-capturas/figma-f26-sem-foco/` (`<código>-<nó>.png`) e 6 com a camada de foco em `docs/design/f45-capturas/figma-f26-*` (só para ordem de foco).
- **Não consegui:** `get_comments` (negado; aprovação da F26 segue não verificada), leitor de tela, teclado externo e capturas do app em 360 × 740 (sem aparelho).
- **Resultado:** `docs/design/F45-checklist-figma-f26-rodada-10.md` (tela × estado, checklist, contraste, alvos, achados R10-01 a R10-04).

#### F45 rodada 11 · Fechamento da paridade F26 × app (2026-11-30, ESQUADRO, etapa 5 de 7)

Sessão Figma `ca89914f-1077-4bf0-9c9c-db597bd61b66`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado nesta rodada.**

- **Lido (`get_metadata`, `use_figma` só leitura):** a seção F26 `106:2097`, X1 `119:905`, C2 `110:2535` e o aviso de sucesso L6 `106:2156`, contra o código de `apps/mobile/src/components/ui` e `theme/tokens.ts`.
- **Correção de dado:** a caixa visível de Voltar e Editar mede **36** no Figma (raio 8, fill branco a 12%), igual ao app; o 44 é só a anotação do alvo de toque. A afirmação "36 × 44 visível" da rodada 9 da ORLA não se sustenta; R10-04 fica como decisão de alvo de toque.
- **Não consegui:** `get_comments` (aprovação da F26 segue não verificada), skill `figma-use` (`get_figma_skill` indisponível; só leitura com `use_figma`), capturas do app em 360 × 740 e leitor de tela (sem aparelho).
- **Resultado:** `docs/design/F45-paridade-fechamento-rodada-11.md` (tela × estado com a fonte de cada célula, divergências de plataforma × reais, só as reais com o token ou texto esperado para a ORLA, e as decisões do PO).

#### F45 rodada 13 · Estado do Figma e conflito do `figma.md` (2026-11-30, ESQUADRO, etapa 5 de 7)

Sessão Figma `200c23e5-d3ba-4aaa-ada4-4bd2814bb416`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado.**

- **Lido:** a seção F26 `106:2097` segue com 130 filhos, 41 frames, 0 ocultos e 39 de 39 camadas de foco visíveis; o nome da seção ainda diz "aguardando aprovação". `get_screenshot` de L5 `109:2453` abriu. `get_comments` negado de novo: a aprovação da F26 segue **não verificada**.
- **Conflito deste arquivo com a `main` `4eb0e13`:** um hunk só (fim do arquivo); resolução provada em clone descartável mantendo as rodadas 10 e 11 e as seções F27 e F28, sem CPF. Não apliquei na branch (aguarda autorização da pessoa).
- **Resultado:** `docs/design/F45-esquadro-rodada-13-estado-figma-e-merge.md`.

#### F45 rodada 16 · Lacunas da rodada 11 e par do E1 (2026-11-30, ESQUADRO, etapa 4 de 6)

Sessão Figma `ef6ffe52-b6cb-4939-b5cc-d5749cdf43b4`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura: nenhum nó foi criado, movido ou alterado.**

- **Lido (`use_figma`, só leitura):** seção F26 `106:2097` (41 frames, 0 ocultos, nome ainda "aguardando aprovação"), V1 `106:2214` (selos de status), N1 `106:2334`, N3 `106:2440` e M1 `106:2368` (borda dos campos de meia largura) e X1 a X4 (`119:905`, `119:976`, `119:1041`, `119:1120`).
- **Não funcionou:** `get_comments` negado de novo; a aprovação da F26 segue **não verificada** e não é presumida.
- **Resultado:** selos e bordas iguais ao código; X1 a X4 sem divergência de medida; R10-03 confirmada; uma divergência nova, R16-01 (selo possivelmente 2 px maior no app, hipótese não medida). Par do E1 comparado por imagem, sem divergência nova. Sem captura 360 × 740 nem leitor de tela (sem aparelho, F-APP-4). Detalhe: `docs/design/F45-esquadro-rodada-16-leitura-figma-e-par-e1.md`.

### F27 · Protótipo de alta fidelidade de Catálogo e Estoque (2026-11-24, ESQUADRO)

Seção nova `191:4113` na página `20:2132` do arquivo de referência `FPdB8RymAnN81pbKfizdzE`: **43 frames de tela** de alta fidelidade (Serviços S1 a S17, Peças P1 a P18, com o Histórico em P12 a P15, e Movimentação M1 a M8; 17 + 18 + 8), mais a folha de foco `F27-F` (`251:921`), que é especificação e não conta como tela. Fluxo iniciado em S3 (`197:4263`). Cada frame tem a camada de foco por controle e a anotação de acessibilidade. 7 componentes novos (justificados no documento) e edições em componentes compartilhados (Campo de texto/Erro, cabeçalhos `20:1592` e `20:1516`, Seletor segmentado, Busca `20:1532`). **Aprovado com ressalvas em 2026-11-24; ver o registro abaixo (2026-11-26). A F39 segue sem wireframe aprovado (exceção registrada).** Detalhe, ids, premissas e o que não foi verificado: `docs/design/F27-prototipo-catalogo-estoque.md`. **Histórico da contagem:** a entrega de 2026-11-24 tinha 36 frames (S1 a S13, P1 a P15 e M1 a M8); em 2026-11-26 entraram 7 (S14 a S17, P16 a P18) e a folha `F27-F`. **Contagem vigente: 43.** Onde este arquivo ou os documentos da F27 falam em 36, é a medição de 2026-11-24, que não foi refeita para os 43 (ver seção 8 do documento da F27).

#### F27 · Registro de aprovação e ajustes da revisão (2026-11-26, ESQUADRO)

Sessão Figma `90c2976e-d677-4fd9-96ae-58dfa2ad77cd`, arquivo `FPdB8RymAnN81pbKfizdzE`, seção `191:4113`, página `20:2132`. Alterei só a seção F27 e os componentes compartilhados já listados; nada fora disso.

| Item | Registro |
|---|---|
| **Data da aprovação** | 2026-11-24, **aprovada com ressalvas** (informação do briefing da revisão; não vi o registro original) |
| **Link da seção aprovada** | `https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=191-4113` |
| **Link da versão do arquivo** | **Não consigo gerar:** o MCP do Figma não cria versão nomeada no histórico. **Pendente, dono: a pessoa** (no Figma, menu do arquivo > "Salvar no histórico de versões", com o nome "F27 aprovada com ressalvas 2026-11-24") e colar o link aqui. Até lá, o link da seção acima é a referência, e ele muda se alguém editar |
| **Exceção da F39 (crit. 8)** | Aceita em 2026-11-24: o protótipo foi desenhado **sem wireframe de Catálogo aprovado**, sobre a base `FPdB8` (mesma escolha da F26). Se a F39 mudar a estrutura de alguma tela, **os frames afetados são refeitos e a F36 usa a versão revisada** |
| **Premissas confirmadas** | (1) histórico como tela própria (P12 a P15); (2) Catálogo como 3ª aba de 4; (3) **saída maior que o saldo bloqueia** (hoje **400 `ESTOQUE_INSUFICIENTE` em M5**, alinhado à F16 em 2026-12-23; o 409 ficou para `GRAVACAO_SIMULTANEA` em M10); (4) edição de peça sem campo de quantidade e sem interruptor de situação; (5) "Saldo após a saída" calculado no cliente. A redação final dos textos de erro é aprovada pela pessoa |
| **Ajustes tratados em 2026-11-26** | Crit. 2, 4, 5, 6, 8, 9, 10, 13, 15: um a um na seção 0 de `F27-prototipo-catalogo-estoque.md` |
| **Reconferência de 2026-11-30** | Só leitura, sessão `55293af1-c417-4189-b1db-eefb7bbcbd51`: 43 frames + folha `F27-F`; 164 reações, 43 alcançáveis a partir de S3, 0 órfãos, 0 sem saída; retornos de P12 (→ M1 → P1), S5 (→ S1) e P5 (→ P1) confirmados no grafo. O clique real em modo Present segue pendente com a pessoa |
| **Frames novos bloqueiam a F36?** | **Não.** S14 a S17 e P16 a P18 só acrescentam estados de carregamento e erro com os mesmos componentes; não mudam estrutura de tela nem contrato. A F36 pode implementá-los junto com as telas que já existiam |

#### F27 · Registro de aprovação: rodada da revisão de 22/12 (2026-12-23, ESQUADRO)

Sessão Figma `e418ef52-8eb3-47fa-b623-59ce2fb36a27`, arquivo `FPdB8RymAnN81pbKfizdzE`, seção `191:4113` (agora 2400 × 15400), página `20:2132`. Detalhe de cada critério e ids: seção 0A de `docs/design/F27-prototipo-catalogo-estoque.md`. Capturas: `docs/design/f27-capturas-r22-12/`.

| Item | Registro |
|---|---|
| **Frames** | 43 telas + folha `F27-F` antes; **+5 telas: M9 `294:5758`, M10 `294:5839`, S18 `294:5907`, P19 `294:6031`, P20 `294:6130`** → 48 telas + folha. Cruzado com a seção 6 de `docs/product/ux-ui-mapeamento.md`: as 6 telas estão cobertas. Divergência: o mapeamento cita "descrição" do serviço; frames e API da F11 não têm. Decisão da pessoa |
| **Estado da aprovação** | **Não aprovada nesta rodada.** A aprovação da versão é humana; nenhuma linha abaixo a marca como feita |
| **Versão nomeada (ADR-056)** | **Pendente, dono: a pessoa.** Salvar a versão (menu do arquivo > "Salvar no histórico de versões") e passar **link e data** para esta linha: `link: ______ · data: ______ · quem aprovou: ______` |
| **Present a partir de S3** | **Pendente, dono: a pessoa.** O MCP não aciona o Present. Registrar aqui o resultado: `percorrido em ______ por ______; observações: ______` |
| **Distância da `main`** | A revisão mediu **307 e 3** (à frente e atrás). O **"91" do briefing não se reproduz**: a BUSSOLA mediu **0 e 0 contra `origin/main`** e **0 e 325 contra a `main` local**. Não medi de novo nesta rodada |
| **Exceção da F39 (crit. 8)** | Mantida: protótipo sem wireframe de Catálogo aprovado. Se a F39 mudar a estrutura, refaz-se os frames afetados. O ADR que fixa a regra (ADR-056, proposto) é do CARTOGRAFO |
| **Contrato da F16/F15 (crit. 10)** | M3, M4, M5, M9, M10, P10, P11, P18 alinhados: motivo obrigatório; ajuste por contagem final (negativo e igual ao saldo = 400); saída maior que o saldo = **400 `ESTOQUE_INSUFICIENTE`**; 409 só `GRAVACAO_SIMULTANEA`; PUT de peça ignora `ativo` (sem interruptor). Texto e chave i18n de P10: **a pessoa aprova** |
| **Selo Inativo (crit. 12)** | Ícone de pausa adicionado (`294:712`); **sugestão, a pessoa decide**. Contraste: texto e ícone 10,03:1; traço 4,44:1 (exige 3:1) |
| **Comentários (crit. 14)** | `get_comments` **negado** de novo; **não li** os comentários do arquivo. Pendente: conceder a permissão ou ler à mão |
| **Banner de erro (crit. 15)** | F27 e F28 = componente OP-002 Banner (triângulo); F26 = quadro local "Aviso de erro" (círculo, padding 13, 328 de largura); F41 = círculo. Nada editado fora da F27. **A pessoa escolhe o ícone** |
| **Aprovações pendentes** | `color/text/placeholderError` (`209:2039`); botão 44 × 44 em `20:1516` e `20:1592` |

**Pendências com dono** (sem estas, a F36 não inicia, segundo o ADR-007 do briefing):

| Pendência | Dono |
|---|---|
| Percorrer o protótipo em modo Present (S3 → S1 → …) e registrar que passou; o MCP não aciona o Present, a evidência minha é a leitura do grafo (164 ligações, 0 órfãos, 0 sem saída) | A pessoa |
| Salvar a versão nomeada do arquivo e colar o link aqui | A pessoa |
| Aprovar o token `color/text/placeholderError` (`209:2039`), proposto por mim, usado em 4 frames da F28 e na F27 | A pessoa |
| Aceitar a mudança do botão do cabeçalho `20:1516`/`20:1592` para 44 × 44 nas 4 telas da F41 (`20:1065`) | A pessoa |
| Verificar `Intl.NumberFormat` pt-BR (R$ 1.234,50; 1,5 hora) no Hermes do iOS e do Android | ORLA (F36) |
| Confirmar contrato e textos de erro (400, 409) quando a F16 existir | ORLA, com a F16 |
| Reproduzir as medições de contraste e foco (seções 8 e 9 do doc da F27) | CRIVO |
| Quando a F39 tiver wireframe aprovado: comparar e refazer os frames afetados | ESQUADRO, com a pessoa |

Divergência do repositório: no repositório, `docs/architecture/adr/ADR-007-…` trata de DTO e nomes, não de "front só depois do protótipo aprovado". A regra que cito vem do briefing; **não achei o ADR que a escreve.** Pendência de registro para o CARTOGRAFO.

#### F27 · Revisão de 2026-12-22 (ESQUADRO)

Sessão Figma `d701db45-4238-4f0c-ac0a-8a0b37457d9e`, arquivo `FPdB8RymAnN81pbKfizdzE`. **Somente leitura** (`use_figma` sem escrita e `get_screenshot`): nenhum nó foi criado, movido ou alterado. Não li as instruções de ferramenta (`get_figma_skill` não está disponível nesta sessão); por isso só li, não editei.

**Estado do gate (ADR-007): NÃO liberado.** A pessoa manteve, em 2026-12-22, a aprovação com ressalvas de 2026-11-24, sem liberar o gate. Falta o link da versão nomeada do arquivo (só a pessoa gera; o MCP não cria versão aprovada e eu **não** salvei versão, porque isso não seria a aprovação dela). A F36 não inicia.

**De onde vêm as respostas das dúvidas 1 a 5.** Não vi o registro original da pessoa; todas vêm do briefing das revisões humanas (2026-11-24 e 2026-12-22) e do briefing da feature. Quem lê isto não deve tratá-las como mais fortes do que isso.

| # | Dúvida | Resposta | Origem | Situação |
|---|---|---|---|---|
| 1 | Depende da F39? | Sim, como a F26 | Briefing da feature (premissa 8: decidido pela pessoa em 2026-11-12) | Decidida. O wireframe de Catálogo **segue sem aprovação**; a exceção de 2026-11-24 permite desenhar sobre a base `FPdB8` e vale até a F39 ter wireframe aprovado |
| 2 | Histórico: tela própria ou seção? | Tela própria (P12 a P15) | Revisão de 2026-11-24 | Confirmada pela pessoa |
| 3 | Posição do Catálogo na barra | 3ª aba de **4** (o arquivo tem 4 abas, não as 5 da F34) | Revisão de 2026-11-24 | Confirmada pela pessoa |
| 4 | Saída maior que o saldo bloqueia? | Bloqueia (400 `ESTOQUE_INSUFICIENTE` em M5, contrato da F16; 409 só para lock) | Revisões de 2026-11-24 e de 2026-12-22 | Confirmada pela pessoa. Textos de erro seguem suposição até a F16 existir |
| 5 | O histórico mostra o usuário? | **Não mostra** (P12 a P15 sem usuário) | **Premissa do ESQUADRO** | **Não confirmada pela pessoa.** Se ela quiser o usuário, os frames P12 a P15 mudam, e o desenho usa só nome fictício |

(A linha "Premissas confirmadas" do quadro de 2026-11-26 lista também a edição de peça sem quantidade e o saldo calculado no cliente: são escolhas minhas, confirmadas na revisão, e não respostas às dúvidas 1 a 5.)

**Conferência no Figma (2026-12-22), para os critérios que dependiam de alguém com acesso ao arquivo.**

| Critério | O que conferi | Resultado |
|---|---|---|
| 1 | A seção `191:4113` tem 43 frames de tela `F27-S/P/M…` (17 + 18 + 8) e a folha `F27-F`, nos ids do documento da F27 | Confere |
| 3 | P1 (`198:4976`) por imagem: "Pastilha de freio" (3 un., mínimo 5) e "Vela de ignição" (4 un., mínimo 4) mostram o selo "Estoque baixo" com ícone de alerta, texto e contorno primary; "Filtro de óleo" (12 un.) não mostra | Confere. Não medi o contraste do selo nesta rodada (é do CRIVO) |
| 11 | P10 (`199:5169`): lista de textos e imagem. **Nenhum campo de quantidade**; "Estoque atual: 12 un. · mínimo 5 un." é texto de leitura, com o botão "Movimentar estoque" logo abaixo | **Confere em parte.** Não existe campo de quantidade, mas **não há frase que diga que o saldo muda por movimentação**: a indicação é só o botão. A pessoa decide se isso basta ou se entra uma linha de apoio (sugestão de texto: "O saldo só muda por movimentação."). Não editei |
| 12 | S10 (ativo) e S11 (inativo) por imagem; S12 por imagem; texto de S1 | Confere. S11 mostra aviso com ícone e texto "Este serviço está inativo." e a chave com a palavra "Inativo"; S10 mostra "Ativo"; S12 abre "Inativar este serviço?" com "Inativar serviço" e "Voltar". Em S1 há "Ativo" e "Inativo" como texto; **não abri a imagem de S1 para ver o selo**, só li o texto |
| 13 | Texto de S1 | **R$ 1.234,50** ("Revisão completa") e **Tempo estimado: 1,5 hora** ("Alinhamento e balanceamento") estão escritos assim nos frames |
| 14 | Varredura de **todos** os nós de texto (visíveis e ocultos) nos 43 frames e na folha `F27-F` com expressões para CPF, e-mail, telefone e placa; busca de preenchimento por imagem | **0 ocorrências** e 0 imagens. Os 182 textos únicos são peças, serviços, valores, `OS-0001` a `OS-0004` e datas inventadas. **Limites:** não varri nomes de camada, comentários do arquivo nem outras seções do arquivo (F26, F28 e demais) |

**Critério 15 · conferência de F26, F41 e F28 depois da edição do Campo de texto e dos cabeçalhos.** Método: **não existe captura anterior** à edição, então não há "antes" para comparar. Comparei o estado atual por medição de nós no Figma (posição, tamanho, texto dentro da caixa). Isto prova que não há quebra de layout hoje; **não prova** que cada pixel é igual ao que foi aprovado antes. Onde cada componente é usado (varredura por instância, em todas as páginas do arquivo):

| Tela de referência | Usa | Resultado |
|---|---|---|
| **F41** (`20:1065`, instâncias `20:1517`, `20:1593`, `20:1599`, `20:1524`) | Cabeçalhos `20:1516` e `20:1592` (4 instâncias) | Cada cabeçalho mede 360 × 56; botão 44 × 44 a 6 pt do topo (à esquerda a 6 pt da borda no "Novo serviço", à direita a 8 pt no "Catálogo"); o título não encosta no botão nos 4 (sem sobreposição). A mudança de 36 para 44 **segue sem aprovação da pessoa** |
| **F28** (17 frames, 34 instâncias de Campo; 6 em erro) | Campo de texto, variante Erro | Nos 4 frames com erro (N2 `177:3549`, P7 `185:4342`, D12 `226:5437`, P13 `227:5437`; 6 campos) todo texto fica dentro da caixa do campo, sem corte (nenhum texto passa da largura do frame). O token `placeholderError` segue **sem aprovação** |
| **F26** | Nenhuma instância do Campo de texto nem dos dois cabeçalhos (pelo nome do componente) | Não afetada pela edição. Limite: a busca foi por nome do componente |

**Navegação (critério 4) e aprovação (critério 6), o que continua com a pessoa.**

- O modo Present não foi percorrido: o MCP não o aciona. Resultado do clique real a partir de S3, com retorno em P12, S5 e P5: **a registrar aqui quando a pessoa percorrer**. Hoje só vale a leitura do grafo (164 reações, 0 órfãos, 0 sem saída).
- O registro de aprovação segue **sem o link da versão**. O campo da tabela de 2026-11-26 continua pendente.
- **Conflito com a `main`: resolvido em 2026-12-23, a pedido da pessoa.** A revisão de 2026-12-22 foi reaplicada sobre a `origin/main` atual; o commit de atualização da conferência F27 x F40 foi descartado porque a `main` já traz a versão refeita em 2026-12-23.

**Pendências com dono depois desta rodada**

| Pendência | Dono |
|---|---|
| Percorrer S3 → … em modo Present e dizer o resultado | A pessoa; ESQUADRO registra |
| Salvar a versão nomeada e passar o link | A pessoa; ESQUADRO cola aqui |
| Aprovar `placeholderError` (`209:2039`) e o botão 44 × 44 da F41 | A pessoa |
| Decidir se P10 precisa de linha "o saldo só muda por movimentação" | A pessoa |
| Confirmar (ou refutar) a premissa 5: histórico sem usuário | A pessoa |
| Reproduzir as 527 medições de texto, as 267 de ícone e o foco visível por frame na folha `F27-F`; conferir vazio/carregando/erro/preenchido de S14 a S16 e P16, e M3 a M5, S15 a S17, P17, P18 | CRIVO |
| `Intl.NumberFormat` pt-BR no Hermes (iOS e Android) | ORLA |
| Registrar o ADR "protótipo aprovado antes do front" | CARTOGRAFO |

### F28 · Protótipo de alta fidelidade das Ordens de Serviço (2026-11-24, ESQUADRO)

Seção `170:2912` (3200 × 13251) na página `20:2132` do arquivo de referência `FPdB8RymAnN81pbKfizdzE`: 50 frames (lista O1–O6, criar N1–N6, detalhe D1–D13, status T1–T7, parcelas e pagamento P1–P18), 11 componentes (entre eles o Formulário de pagamento `184:3835`, mestre provisório para a F29 adotar sem detach), a camada de foco por controle (oculta por padrão, para não bloquear o clique do protótipo) e, abaixo de cada frame, a anotação de acessibilidade e i18n. Fluxo principal iniciado em O1 (`172:2928`), com 21 pontos de partida da F28 no total; 132 reações lidas, 25 de 50 frames alcançáveis pelo clique a partir de O1. Contraste de texto sem falha em 935 trechos; todos os nós com clique medem 44 × 44 ou mais. Revisão de 24/11: tela filtrada O6 com retorno que preserva o filtro, pagamento PARCIAL e PAGO (P14–P18), chips e ícone Perfil em 44 pt, camada de foco conferida. **Aguardando aprovação; a F39 ainda não está aprovada**, D1 a D5 sem decisão e modo Present não percorrido. Detalhe, ids, decisões e o que não foi verificado: `docs/design/F28-prototipo-os.md`.

#### F28 · Rodada de 2026-12-24, após a revisão da pessoa (ESQUADRO)

Mesmo arquivo e seção `170:2912`, agora com 3200 × 17720, 64 frames e 186 reações (179 de clique, 7 de tempo). Novos: N7–N10 (formulário vazio, carregando, erro ao carregar, cliente escolhido), O7–O9 (busca sem resultado e filtros), D14–D17 (adicionar peça, nova OS, após análise, cancelada), T8–T9 (OS aberta) e P19 (valor zero). Criada a coleção de protótipo `317:7124` (`lista/filtroAtivo`) para o voltar preservar o filtro. Medição nos 64 frames: 1.313 textos sem falha de contraste, 3.107 preenchimentos e traços ligados a variável, 179 alvos com 44 × 44 ou mais. **Não aprovado:** F39 sem aprovação, D1 a D5 e critério 12 sem decisão, modo Present não percorrido. Detalhe: `docs/design/F28-prototipo-os.md`; textos e chaves: `docs/design/F28-textos-i18n.md`.

#### F28 · Terceira rodada de 2026-12-24: conferência dos critérios em aberto (ESQUADRO)

Mesma seção `170:2912`, hoje com 3200 × 30022, 93 frames e 468 reações (458 de clique, 10 de tempo): 92 frames O, N, D, T e P mais o aviso X1 `329:8292`. Nesta rodada: voltar condicional em 21 cabeçalhos, data da D24 e aviso de status final da D29 corrigidos, 31 anotações novas com chaves, grade sem sobreposição, pontos de partida em D7, O14 e O15. O mestre `184:3835` está na seção `329:8689` (F29). Capturas em `docs/design/f28-capturas/`. **Não aprovado:** F39 sem aprovação, D1 a D5 e critério 12 sem decisão registrada, modo Present não percorrido. Detalhe: `docs/design/F28-prototipo-os.md`.

### F46 · Protótipo do Início: estados e fluxo de vagas (2026-12-24, ESQUADRO)

Seção [`373:9123`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9123) na página `20:2132` do arquivo de referência `FPdB8RymAnN81pbKfizdzE`: estados de Garagem e Pagamentos, fluxos de ocupar e liberar, lista longa, componente de aba (`376:10993`), anotações de acessibilidade e 7 pontos de partida. Frames, ids e medidas: `docs/design/F46-prototipo-inicio.md`.

Ajustes da revisão (2026-12-25): "Livre" nas vagas sem veículo, tempo na vaga, 21 barras trocadas por instâncias de `376:10993` com pílula branca, áreas de toque de 44 × 44 em Perfil e Voltar, "Cancelar" ligado em quatro diálogos, vagas clicáveis no A7 e frame de origem `276:4987` corrigido (ordem das parcelas e "Livre"). Capturas em `docs/design/f46-capturas/`.

Cliente sem veículo (2026-12-25): O2s (`375:9441`) ganhou "Adicionar veículo" (`391:10531`), ligado ao cadastro de veículo já existente (`106:2334`, F35); "Escolher outro cliente" virou secundário e as anotações N1 a N3 foram atualizadas. O retorno à escolha de veículo fica para a F53. A observação da revisão sobre os roteiros não é a aprovação formal.

Segunda revisão (2026-12-25): ligações, variantes da aba e alvos de toque relidos no Figma; captura 02 recomposta com o O2s atual; numeração alinhada ao card (F52, F53, F54). Detalhe: seção 13 de `docs/design/F46-prototipo-inicio.md`.

Aprovação (Product Owner): **pendente**, sem data. Versão nomeada: **não criada** (depende da aprovação). Modo Present não percorrido.

### F29 · Protótipo de alta fidelidade de Financeiro (2026-12-24, ESQUADRO)

Seção [`356:7911`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7911) na página `20:2132` do arquivo de referência `FPdB8RymAnN81pbKfizdzE`: 32 frames (parcelas FP1–FP6, registro de pagamento FR1–FR8, lançamentos FL1–FL7, lançamento manual FM1–FM6, detalhe FD1–FD5), 1 componente novo (`356:7931`, status de parcela com ícone e rótulo), 110 reações, camadas de foco ocultas nos 32 frames e anotações. Ponto de partida "F29 — Financeiro".

Fora da seção, em nós criados nesta operação: variável `navegacao/origemOS` (`365:9050`), voltar do detalhe de OS (`I225:5322;174:3019`), cartão `328:9469` e ícones no selo de status `170:2935` da F28.

Capturas em `docs/design/f29-capturas/`. **Aguardando aprovação; a F39 segue sem aprovação** e o modo Present não foi percorrido. Detalhe, links, textos e dúvidas: `docs/design/F29-prototipo-financeiro.md`.

### F47 · Tab bar de 5 itens (2026-12-24, ESQUADRO)

Frame [`276:4987`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=276-4987), barra `277:5053` (360 × 62, cinco células de 72). Ordem: Início, Ordens, Clientes, Catálogo, Financeiro. **Esta ordem substitui a barra de 4 itens de `20:1102` e `20:1340` (F34/F41)**, que não foram alterados. Só leitura no Figma. Especificação: `docs/design/F47-especificacao-tab-bar-5-itens.md`.

| Aprovação da barra `277:5053` (gate do ADR-056) | |
|---|---|
| Situação | **Pendente**: falta a confirmação da pessoa |
| Data | |
| Versão nomeada | |
| Inclui trocar o coral da D-17 por branco no item selecionado? | |

2026-12-24 (ORLA): a barra foi implementada por instrução do comandante, já com o item selecionado branco. A instrução não é registro de aprovação: o quadro acima segue pendente.

2026-12-25 (ESQUADRO): o item Início foi inserido em `20:1102`, `20:1340`, `20:1544`, `20:1850`, `20:409`, `20:650`, `20:941` e `1:350`; a frase "não foram alterados" acima deixa de valer para `20:1102` e `20:1340`. Cores não mudaram. Comparação com o app, divergências e nós ajustados: `docs/design/F47-paridade-tab-bar.md`. A aprovação segue pendente.

2026-12-25 (ESQUADRO, segunda passagem, só leitura, sessão `ccfcb1ed-4be3-4ea7-99e1-e9d0fc12511e`): lidos `277:5053`, `276:4987`, `376:10993` e `83:844`. Além das decisões já listadas, falta decidir o destaque do selecionado: `277:5055` usa branco a 12%; `376:10970` usa branco cheio com ícone escuro. Achados para o ORLA em `docs/design/F47-paridade-tab-bar.md`.

2026-12-25 (ESQUADRO, após a revisão humana das 17:20, só leitura, sessão `15eb53bc-c5eb-4181-8370-1bf83c9fdaae`): lidos `277:5053`, `276:4987`, `373:9124`, `373:9207` e `376:10993`. Os comentários do arquivo não foram lidos (permissão negada). **Nenhuma aprovação foi dada; o quadro segue pendente.** O que a pessoa precisa decidir:

| Pergunta | Resposta |
|---|---|
| Aprova a barra `277:5053` (ADR-056)? | |
| Referência da paridade: `276:4987` ou F46-A1 (`373:9124`, ainda aguardando aprovação)? | |
| Destaque: branco a 12% (`277:5055`) ou branco cheio com ícone escuro (`373:9207`)? | |
| Selecionado branco no lugar do coral da D-17? | |
| Financeiro indisponível a 50% (`83:844`) ou cheio (`277:5076`)? | |
| Destaque em qualquer aba selecionada, não só no Início? | |

2026-12-25 (ORLA): os ícones da barra passaram a ser os vetores de `277:5053`, e o modo de duas linhas ganhou recuo vertical. **Nenhuma aprovação foi dada; o quadro segue pendente.**

#### Decisão da pessoa aprovadora (pedida na revisão de 25/12, 20:06)

A revisão perguntou: "Se a aprovação da barra 277:5053 for sua, qual é a decisão?" (opções: aprovo como está, com destaque branco a 12%; aprovo com mudanças; ainda não aprovo; quem aprova é outra pessoa). **Nenhuma resposta chegou a esta etapa.** Sessão de leitura: `0178ff24-44c0-4d6c-8b75-5f1279d85d08`.

| Item | Está no app | Alternativa no arquivo | Recomendação (ESQUADRO) | Decisão |
|---|---|---|---|---|
| Barra `277:5053` (ADR-056) | implementada | — | aprovar | **Pendente** |
| D1 Financeiro indisponível | 50% (`83:844`) | cheio (`277:5076`) ou cheio com risco (`376:10986`) | 50% | **Pendente** |
| D2 Item selecionado | branco, 12,12:1 | coral `#EE8279`, 4,68:1 (D-17, F41) | branco | **Pendente** |
| D3 Destaque nas outras abas | em qualquer aba ativa | `277:5053` só desenha no Início | qualquer aba | **Pendente** |
| D6 Destaque | branco a 12%, ícone branco (`277:5055`) | branco cheio, ícone escuro (`376:10970`) | 12% | **Pendente** |
| Frame de referência | `276:4987` | F46-A1 `373:9124`, não aprovado | `276:4987` | **Pendente** |

Quem aprova, data e versão nomeada: em branco até a resposta.

### F43 · Ajustes nos frames do F29 (2026-12-28, ESQUADRO)

Seção [`356:7911`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7911), sessão `c3e823aa-7ca9-4764-a43b-62c263a95426`. Sem tela nova e sem mudança de fluxo: os frames passaram a seguir os critérios de aceitação da F43 e o limite da API.

| Ajuste | Nós |
|---|---|
| Selos "Pendente", "Parcial", "Paga", "Atrasada" (antes em maiúsculas) | componente `356:7931`: `356:7916`, `356:7921`, `356:7925`, `356:7930` |
| Filtros "Atrasadas", "Pendentes", "Parciais" (`405:2329`–`405:2363`) | linhas `356:8043`, `356:8247`, `356:8462`, `356:8623`, `356:8778`, `356:8944` (FP1–FP6); `356:8247` alinhada à direita para mostrar "Pagas" |
| Filtro por tipo "Todos", "Entrada", "Saída" | FL1–FL7: `405:2365`, `405:2382`, `405:2399`, `405:2416`, `405:2433`, `405:2450`, `405:2467` |
| "Data final não pode ser anterior à inicial" | `358:9165` (FL5) |
| "A descrição pode ter no máximo 255 caracteres." | `I364:9622;174:3058` (FM6) |
| "Valor do pagamento excede o saldo da parcela" | `I364:9660;184:3839;174:3058` (FR8) |
| Campo "Data do pagamento" visível (camada já existente em `184:3835`) | `357:8294`, `357:8404`, `357:8449`, `357:8500`, `364:9660`, `329:8698`, `329:8757`, `329:8826`, `329:8888` |
| Marca de seleção na forma escolhida: camada "Ícone selecionado", oculta no componente `184:3832` | visível em `357:8294`, `357:8404`, `357:8500`, `364:9660`, `329:8698`, `329:8826`, `329:8888` |
| Anotações (foco, chaves de texto, "atrasada") | `358:10147`, `358:10149`, `358:10153`, `358:10161`, `358:10175` |
| Descrição da variável `color/text/placeholderError` `#66625E` | `VariableID:209:2039` |

`184:3832`, `184:3835` e a seção `329:8689` são também usados ou vizinhos do F28; as instâncias do F28 não mudam. Frames reexportados em `docs/design/f43-capturas/`. O F29 segue **aguardando aprovação**, agora com estes ajustes. Divergências e decisão de contraste: `docs/design/F43-divergencias-atual.md`.
