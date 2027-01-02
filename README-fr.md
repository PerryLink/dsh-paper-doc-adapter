# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-paper-doc-adapter` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule pour la conception d'examens et le contrôle qualité pédagogique. Il lit des tableaux d'examens analysés en JSON ou YAML (en-tête + une ligne par question) et évalue les règles `PD-001`–`PD-008` de `rules/paper-doc-adapter.yaml` (`2026.1`) : présence du numéro et de l'énoncé, réponse ou explication, somme des points face à `totalScore`, types de questions institutionnels, plages de difficulté, unicité des identifiants (ex. yotta ID), étiquettes de notions et espaces réservés de modèle.

> **Avis de limite de tableau générique** : Ce plugin contrôle les sujets analysés comme des tableaux génériques sans inspecter la structure interne de chaque type de question (plage d'options QCM ou nombre de blancs). La plage de difficulté `0–1` est une convention locale modifiable. Les clauses verbatim de JY/T 0606 n'étant pas incluses, la sévérité maximale de toutes les règles est `warn` ou `info`.

![Carte d'outil dsh-paper-doc-adapter](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. Exécutez l'exemple intégré (`samples/quickstart/input/PD-001-unsafe.json`) dans le chat :

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Pour reproduire la sortie attendue hors ligne depuis le dépôt :

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

Résumé attendu : `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (sortie complète dans `samples/quickstart/expected/result.json`).

![Capture de démarrage rapide](docs/assets/quickstart.png)

## Capacités clés

- **Complétude et somme des points (`PD-001`–`PD-003`)** : Vérifie `questionNo` et `stem`, impose `answer` ou `explanation`, et compare la somme des barèmes au `totalScore` (tolérance par défaut `0.01`).
- **Types institutionnels et échelles de difficulté (`PD-004`, `PD-005`)** : `PD-004` vérifie la liste configurée des types (vide par défaut, classée `skipped`) ; `PD-005` contrôle la difficulté numérique dans `min`–`max` (par défaut `0`–`1`).
- **Unicité des ID et détection de modèles (`PD-006`–`PD-008`)** : Détecte les ID en double ou vides (évitant l'écrasement silencieux à l'import), vérifie les étiquettes de notions et repère les marqueurs de modèle.
- **Règles déclarées en YAML** : Les 8 règles résident en YAML et les contrôles non exécutables sont signalés dans `skipped`.
- **Hors ligne sans effet de bord** : Aucun réseau, aucun appel modèle, aucune écriture disque ; compatible `native` et `ptc`.

## Fonctionnement

![Diagramme de flux dsh-paper-doc-adapter](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

Le plugin enregistre un seul outil, `paper_doc_adapter`. Il lit le tableau JSON/YAML via `parseTable` en conservant les en-têtes d'origine, évalue `PD-001`–`PD-008` et retourne `issues` (`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`) ainsi que `skipped`.

## Commandes, outils et interface

| Outil | Rôle | Paramètres principaux |
| --- | --- | --- |
| `paper_doc_adapter` | Exécute les contrôles structurels et de barème `PD-001`–`PD-008` sur des sujets analysés | `file`, `material` |

Voir [docs/configuration.md](docs/configuration.md) pour toutes les clés (dont `maxBytes`) et les 8 règles. Les résultats s'affichent dans la carte d'outil DSH standard.

## Configuration

Les clés du plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) se configurent dans `cordis.yml` / le patch de profil. Les paramètres de règle se trouvent dans `rules/paper-doc-adapter.yaml`. Référence complète dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Lit uniquement les fichiers locaux indiqués (`writes: []`, `network: false`, `external: []`). Aucun réseau, aucune télémétrie, aucune écriture (voir [PRIVACY.md](PRIVACY.md)).
- **Limite pédagogique** : Vérifie uniquement la structure, l'arithmétique des barèmes et l'unicité des clés ; n'évalue ni la qualité des items ni l'exactitude des réponses.
- **Pas d'analyse interne par type** : Ne contrôle pas les plages d'options QCM ni les textes à trous.
- **Taille et règles non configurées** : Limité par `maxBytes` (20 MiB par défaut) ; `PD-004` vide, colonne ID absente (`PD-006`) ou `totalScore` illisible basculent en `skipped`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : Locale et hors ligne sous Windows, macOS et Linux

## Extensions et usage avancé

- **Adapter types et échelle de difficulté** : Copiez `rules/paper-doc-adapter.yaml`, renseignez `values` pour `PD-004` et ajustez `min`/`max` pour `PD-005` (`1`–`5` ou `0`–`100`), puis chargez via `rulesFile`.
- **Contrôle par lots** : Utilisez le mode `ptc` pour vérifier un lot de sujets.

## FAQ

**Pourquoi `PD-006` signale-t-il les ID en double en `warn` ?**
Des ID yotta/banque en double peuvent écraser silencieusement des questions existantes lors de l'importation.

**Un écart de 0,5 point entre la somme et `totalScore` est-il détecté ?**
Oui. `PD-003` utilise une tolérance par défaut de `0.01` et signale les cellules vides ou non numériques.

**Faut-il séparer l'indice d'affichage et le numéro de question (`questionNo`) ?**
Oui. L'indice sert au repérage de ligne, tandis que `questionNo` est contrôlé par `PD-001`.

## Écosystème et interopérabilité

`dsh-paper-doc-adapter` appartient à la famille de plugins DeepSeek Harness de PerryLink (Apache-2.0) et s'associe à `dsh-essay-rubric-check` et `dsh-learning-gap-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) et [SECURITY.md](SECURITY.md). Licence [Apache-2.0](LICENSE).
