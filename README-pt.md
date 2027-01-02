# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura

## Visão geral

`dsh-paper-doc-adapter` é um plugin local offline e somente leitura do DeepSeek Harness (DSH) para pesquisa curricular, elaboração de provas e correção. Ele lê tabelas JSON ou YAML de provas analisadas (cabeçalho da prova + uma linha por questão) e avalia as regras `PD-001`–`PD-008` de `rules/paper-doc-adapter.yaml` (`2026.1`), verificando número e enunciado, presença de gabarito ou resolução, soma de pontuações frente a `totalScore`, tipos institucionais de questão, faixas de dificuldade, unicidade de IDs (como yotta ID), marcação de tópicos e placeholders de modelo.

> **Aviso de limite de tabela genérica**: O plugin verifica a prova como tabela genérica e não analisa a estrutura interna de cada tipo de questão (como alternativas ou lacunas). A faixa de dificuldade `0–1` é uma convenção local ajustável. Como cláusulas literais de JY/T 0606 não são incluídas, todas as regras têm teto de severidade `warn` ou `info`.

![Cartão de ferramenta dsh-paper-doc-adapter](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. Execute a amostra incluída (`samples/quickstart/input/PD-001-unsafe.json`) no chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproduzir o resultado esperado offline a partir do repositório:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

Resumo esperado: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (saída completa em `samples/quickstart/expected/result.json`).

![Captura do início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Completude e soma de pontos (`PD-001`–`PD-003`)**: Confere `questionNo` e `stem`, exige `answer` ou `explanation` e compara a soma das pontuações ao `totalScore` do cabeçalho (tolerância padrão `0.01`).
- **Tipos institucionais e escala de dificuldade (`PD-004`, `PD-005`)**: `PD-004` valida contra sua lista de tipos (vazia por padrão, entrando em `skipped`); `PD-005` valida dificuldade numérica em `min`–`max` (padrão `0`–`1`).
- **Unicidade de IDs e placeholders (`PD-006`–`PD-008`)**: Detecta IDs duplicados ou vazios (evitando sobrescrita silenciosa na importação), checa tópicos de conhecimento e busca placeholders residuais.
- **Regras em YAML**: Todas as 8 regras ficam em YAML, com relato transparente de regras não executadas em `skipped`.
- **Offline e sem efeitos colaterais**: Sem rede, sem chamadas de modelo e sem editar arquivos; suporta modos `native` e `ptc`.

## Como funciona

![Diagrama de fluxo dsh-paper-doc-adapter](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

O plugin registra uma única ferramenta, `paper_doc_adapter`. Lê a tabela JSON/YAML preservando os cabeçalhos originais via `parseTable`, avalia `PD-001`–`PD-008` e retorna `issues` (`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`) e `skipped`.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
| --- | --- | --- |
| `paper_doc_adapter` | Executa checagens estruturais e de pontuação `PD-001`–`PD-008` em provas analisadas | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves (incluindo `maxBytes`) e as 8 regras. Os resultados aparecem no cartão padrão do DSH.

## Configuração

As chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) podem ser ajustadas em `cordis.yml` / patch de perfil. Os parâmetros de regra ficam em `rules/paper-doc-adapter.yaml`. Detalhes completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`). Sem rede, sem telemetria e sem gravação em disco (ver [PRIVACY.md](PRIVACY.md)).
- **Limite de revisão acadêmica**: Verifica apenas completude estrutural, soma aritmética e unicidade de chaves; não avalia qualidade pedagógica nem correção do gabarito.
- **Sem análise interna por tipo**: Não valida intervalos de alternativas ou lacunas.
- **Tamanho e regras sem configuração**: Sujeito a `maxBytes` (padrão 20 MiB); `PD-004` vazio, ausência da coluna de ID em `PD-006` ou `totalScore` inválido entram em `skipped`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Ambiente**: Execução local offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Personalizar tipos e escala de dificuldade**: Copie `rules/paper-doc-adapter.yaml`, preencha `values` em `PD-004` e ajuste `min`/`max` em `PD-005` (`1`–`5` ou `0`–`100`), carregando via `rulesFile`.
- **Verificação em lote**: Use o modo `ptc` ao validar muitos arquivos de prova.

## Perguntas frequentes

**Por que `PD-006` trata IDs duplicados como `warn`?**
IDs yotta/banco duplicados podem sobrescrever questões existentes silenciosamente na importação.

**Uma diferença de 0,5 ponto na soma em relação a `totalScore` é detectada?**
Sim. `PD-003` usa tolerância padrão de `0.01` e sinaliza células vazias ou não numéricas.

**O índice de exibição e o número da questão (`questionNo`) devem ficar em colunas separadas?**
Sim. O índice serve para localizar linhas no relatório, enquanto `questionNo` é checado por `PD-001`.

## Ecossistema e interoperabilidade

`dsh-paper-doc-adapter` faz parte da família de plugins DeepSeek Harness da PerryLink (Apache-2.0) e combina com `dsh-essay-rubric-check` e `dsh-learning-gap-check`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Mais detalhes em [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md). Licenciado sob [Apache-2.0](LICENSE).
