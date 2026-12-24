# dsh-paper-doc-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,507** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-paper-doc-adapter); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-paper-doc-adapter` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a pesquisa curricular, elaboração de provas e operações de correção. Ele lê uma tabela de prova analisada em JSON ou YAML (cabeçalho da prova mais uma linha por questão) e avalia as regras `PD-001` a `PD-008` em `rules/paper-doc-adapter.yaml` (`2026.1`), cobrindo completude de número e enunciado da questão, presença de resposta/explicação, soma de pontuações frente ao `totalScore` do cabeçalho, vocabulários institucionais de tipos de questão, faixas de dificuldade, unicidade de IDs de questão (como yotta ID), marcação de pontos de conhecimento e detecção de marcadores de posição.

> **Aviso de limite de tabela genérica**: Este plugin trata provas analisadas como tabelas genéricas e não inspeciona a estrutura interna por tipo de questão (como associar letras de resposta a alternativas ou contar lacunas). A faixa padrão de dificuldade `0–1` é uma convenção local ajustável ou desativável. Como cláusulas literais da JY/T 0606 não são incluídas, todas as regras ficam limitadas a `warn` ou `info`.

![dsh-paper-doc-adapter tool card screenshot](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. Execute o exemplo incluído (`samples/quickstart/input/PD-001-unsafe.json`) no chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproduzir a saída esperada offline a partir do diretório do repositório:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

Resumo esperado: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (saída completa em `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Completude de questões e soma de notas (`PD-001`–`PD-003`)**: Verifica se `questionNo` e `stem` estão preenchidos, ao menos `answer` ou `explanation` está presente, e se as notas por questão somam `totalScore` do cabeçalho (tolerância padrão `0.01`), sinalizando células vazias ou não numéricas.
- **Tipos institucionais e escalas de dificuldade (`PD-004`, `PD-005`)**: `PD-004` verifica contra sua lista configurada de tipos de questão (vazia por padrão, reportada em `skipped`); `PD-005` verifica dificuldade numérica dentro de `min`–`max` (padrão `0`–`1`).
- **IDs únicos e varredura de marcadores (`PD-006`–`PD-008`)**: Detecta IDs de questão duplicados ou ausentes (ignorando espaços para evitar sobrescrita silenciosa na importação), verifica tags de conhecimento e busca marcadores de modelo nos enunciados.
- **Conjunto de regras orientado a dados**: Todas as 8 regras residem em YAML com verificação de citações e tetos de severidade no carregamento; regras não executáveis aparecem em `skipped`.
- **Offline e sem efeitos colaterais**: Não faz chamadas de rede nem de modelo, nunca edita arquivos fonte e suporta lotes nos modos `native` e `ptc`.

## Como funciona

![dsh-paper-doc-adapter workflow diagram](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

O plugin registra uma única ferramenta, `paper_doc_adapter`. Ele analisa uma tabela de prova JSON ou YAML mantendo os cabeçalhos originais, avalia `PD-001`–`PD-008` de `rules/paper-doc-adapter.yaml` e retorna `issues` estruturados (com `locator.row`, `locator.column`, `found`, `expected`, `basis` e `fix`) ao lado de `skipped`.

## Comandos, ferramentas e UI

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `paper_doc_adapter` | Executar verificações estruturais e de soma de notas `PD-001`–`PD-008` em provas analisadas | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves do plugin (incluindo `maxBytes`), a tabela de 8 regras, parâmetros e exemplos de esquema YAML. O plugin renderiza via cartões padrão do DSH sem painéis UI ou comandos slash extras.

## Configuração

As chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) podem ser configuradas em `cordis.yml` / patches de perfil. Parâmetros por regra (tolerância de `PD-003`, lista de tipos de `PD-004`, faixa de dificuldade de `PD-005`, termos de marcador de `PD-008`) ficam em `rules/paper-doc-adapter.yaml`. Veja [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais especificados pelo usuário (`writes: []`, `network: false`, `external: []`). Não faz requisições de rede, não envia telemetria e não grava nada em disco (veja [PRIVACY.md](PRIVACY.md)).
- **Limite de revisão acadêmica**: Verifica apenas completude estrutural, aritmética de notas e unicidade de chaves; não avalia qualidade dos itens, correção das respostas ou validade da avaliação.
- **Sem análise estrutural por tipo**: Não valida intervalos de alternativas de múltipla escolha nem contagem de lacunas.
- **Limites de tamanho e não configurados**: Sujeito a `maxBytes` (20 MiB por padrão); `PD-004` (`values` vazio), `PD-006` (coluna ID ausente) e `PD-003` (`totalScore` não analisável) aparecem em `skipped`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Runtime**: Execução local totalmente offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Personalizar tipos de questão e escalas de dificuldade**: Copie `rules/paper-doc-adapter.yaml`, preencha `values` para `PD-004` e ajuste `min`/`max` para `PD-005` (ex.: `1`–`5` ou `0`–`100`), depois carregue via `rulesFile`.
- **Verificações em lote por diretório**: Use o modo `ptc` ao validar grandes conjuntos de provas analisadas para diluir o custo do esquema.

## Perguntas frequentes

**P: Por que `PD-006` trata IDs de questão duplicados como `warn`?**
R: IDs yotta ou de banco de questões duplicados podem sobrescrever silenciosamente questões existentes na importação, então `PD-006` sinaliza tanto duplicados quanto IDs em branco (omitindo apenas se a coluna ID estiver ausente).

**P: Uma diferença de 0,5 ponto entre as notas das questões e `totalScore` será detectada?**
R: Sim. `PD-003` usa tolerância padrão de `0.01` e também sinaliza células vazias ou não numéricas linha por linha.

**P: O índice de exibição da linha (`序号`) e o número da questão (`题号`) devem ficar em colunas separadas?**
R: Sim. `序号` é usado nos localizadores de linha exibidos, enquanto `题号` (`questionNo`) é verificado por `PD-001`.

## Ecossistema e interoperabilidade

`dsh-paper-doc-adapter` faz parte da família de plugins DeepSeek Harness de PerryLink (99 plugins Apache-2.0) e combina com plugins educacionais como [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check) e [dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md) para mais detalhes. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
