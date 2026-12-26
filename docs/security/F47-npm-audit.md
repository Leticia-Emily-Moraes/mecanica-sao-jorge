# F47 · Triagem do `npm audit` (apps/mobile)

Data: 25/12/2026. Autor: ESQUADRO. Falta a revisão do VIGIA.

## Método

- Branch: `npm --prefix apps/mobile audit --json`.
- `main`: `package.json` e `package-lock.json` extraídos com `git show main:...` para uma pasta temporária, depois `npm audit --package-lock-only --json`.

| | Baixa | Moderada | Alta | Crítica | Total |
|---|---|---|---|---|---|
| `main` | 1 | 13 | 12 | 1 | 27 |
| Branch F47 | 1 | 15 | 14 | 1 | 31 |

## Vieram da F47 (4)

| Pacote | Severidade | Origem |
|---|---|---|
| `css-select` | alta | dependência de `react-native-svg` |
| `domutils` | alta | via `css-select` |
| `css-what` | moderada | via `css-select` |
| `react-native-svg` 15.12.1 | moderada | direta, por causa de `css-select` |

Os avisos são de negação de serviço e reemissão de CSS ao processar seletores ou documentos. O app importa só `Svg` e `Path` (`components/ui/tab-icon`), com traços fixos no código e sem CSS ou SVG externo. Pela leitura dos imports, não há entrada externa que alcance esse código (não analisei o pacote gerado).

A correção que o npm oferece é voltar para `react-native-svg@10.0.0`, incompatível com o SDK 54. Recomendo manter 15.12.1 e rever na próxima atualização do Expo. A alternativa sem a dependência (PNG em três escalas) está na seção 11.1 da especificação.

## Já existiam na `main` (27)

Nenhuma mudou de severidade.

| Grupo | Pacotes | Correção oferecida |
|---|---|---|
| Crítica | `cross-spawn` (injeção de comando no Windows, transitiva) | `npm audit fix` |
| Sem quebra | `image-size`, `tar`, `ws`, `glob`, `terser`, `node-forge`, cinco pacotes `@typescript-eslint/*` | `npm audit fix` |
| Exige Expo novo | `expo`, `@expo/cli`, `@expo/fingerprint`, `@expo/metro-config`, `postcss`, `minimatch` | `expo@52` (o npm sugere uma versão anterior; não aplicar) |
| Exige `expo-router` novo | `expo-router`, `query-string`, `decode-uri-component`, `semver` | `expo-router@58` (fora do SDK 54) |
| Só de teste | `jest-expo`, `jest-environment-jsdom`, `jsdom`, `@types/jsdom`, `parse5` | `jest-expo@47` (não aplicar) |

`decode-uri-component` chega pelo `expo-router` e pode processar deep link: é o item pré-existente que vale avaliar primeiro (suposição, não testada).

## Recomendação

Não rodar `npm audit fix --force`. Tratar o "sem quebra", com a crítica, em uma entrega própria. Nada foi alterado nas dependências.
