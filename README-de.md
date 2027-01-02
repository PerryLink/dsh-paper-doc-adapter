# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin mit reinem Lesezugriff

## Überblick

`dsh-paper-doc-adapter` ist ein lokales Offline-Plugin mit reinem Lesezugriff für DeepSeek Harness (DSH) für Prüfungsentwicklung, Lehrplanarbeit und Korrekturprozesse. Es liest geparste Prüfungstabellen im JSON- oder YAML-Format (Kopfzeile plus eine Zeile je Aufgabe) und prüft die Regeln `PD-001`–`PD-008` in `rules/paper-doc-adapter.yaml` (`2026.1`) auf Vollständigkeit von Aufgabennummer und Aufgabentext, Antwort/Lösung, Punktesumme gegen `totalScore`, einrichtungsspezifische Aufgabentypen, Schwierigkeitsbereiche, eindeutige Aufgaben-IDs (z. B. yotta ID), Kompetenz-Tags und Vorlagen-Platzhalter.

> **Hinweis zur Tabellen-Grenze**: Dieses Plugin prüft geparste Klausuren als generische Tabellen und analysiert keine aufgabentypspezifische Innenstruktur (etwa Antwortoptionen oder Lückenzahlen). Der Standard-Schwierigkeitsbereich `0–1` ist eine anpassbare lokale Konvention. Da keine wörtlichen JY/T-0606-Klauseln enthalten sind, ist der Schweregrad aller Regeln auf `warn` oder `info` begrenzt.

![dsh-paper-doc-adapter Tool-Karte](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/PD-001-unsafe.json`) im Chat ausführen:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Erwartete Ausgabe lokal offline reproduzieren:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (Details in `samples/quickstart/expected/result.json`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Vollständigkeit & Punktesumme (`PD-001`–`PD-003`)**: Prüft `questionNo` und `stem`, verlangt `answer` oder `explanation` und vergleicht die Summe der Einzelpunkte mit `totalScore` (Standardtoleranz `0.01`).
- **Aufgabentypen & Schwierigkeitsskalen (`PD-004`, `PD-005`)**: `PD-004` prüft gegen die konfigurierte Typenliste (standardmäßig leer, daher `skipped`); `PD-005` prüft numerische Schwierigkeitswerte innerhalb von `min`–`max` (Standard `0`–`1`).
- **Eindeutige IDs & Platzhalter-Scan (`PD-006`–`PD-008`)**: Erkennt doppelte oder fehlende Aufgaben-IDs (verhindert stilles Überschreiben beim Import), prüft Wissens-Tags und sucht Vorlagen-Platzhalter.
- **Datengesteuertes Regelwerk**: Alle 8 Regeln liegen in YAML; nicht ausführbare Regeln erscheinen transparent unter `skipped`.
- **Offline & ohne Seiteneffekte**: Kein Netzwerk, keine Modellaufrufe, keine Dateiänderungen; unterstützt `native` und `ptc`.

## Funktionsweise

![dsh-paper-doc-adapter Ablaufdiagramm](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

Das Plugin registriert das Tool `paper_doc_adapter`. Es liest die JSON/YAML-Tabelle über `parseTable` unter Beibehaltung der Originalspalten, wertet `PD-001`–`PD-008` aus und liefert strukturierte `issues` (`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`) sowie `skipped`.

## Befehle, Tools & Oberfläche

| Tool | Zweck | Hauptparameter |
| --- | --- | --- |
| `paper_doc_adapter` | Führt Struktur- und Punktesummenprüfungen `PD-001`–`PD-008` auf geparsten Klausuren aus | `file`, `material` |

Alle Konfigurationsschlüssel (inkl. `maxBytes`) und die 8 Regeln sind in [docs/configuration.md](docs/configuration.md) dokumentiert. Die Anzeige erfolgt in der Standard-DSH-Tool-Karte.

## Konfiguration

Plugin-Schlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) lassen sich in `cordis.yml` / Profil-Patches setzen. Regelparameter liegen in `rules/paper-doc-adapter.yaml`. Details in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Liest nur vom Nutzer angegebene lokale Dateien (`writes: []`, `network: false`, `external: []`). Kein Netzwerk, keine Telemetrie, kein Schreibzugriff (siehe [PRIVACY.md](PRIVACY.md)).
- **Fachliche Grenze**: Prüft nur strukturelle Vollständigkeit, Punktesummen und ID-Eindeutigkeit; bewertet weder Aufgabenqualität noch fachliche Korrektheit.
- **Keine typspezifische Innenanalyse**: Prüft weder Antwortoptionen noch Lückenzahlen.
- **Größe & unkonfigurierte Regeln**: Unterliegt `maxBytes` (Standard 20 MiB); leere `PD-004`-Werte, fehlende ID-Spalte (`PD-006`) oder unlesbarer `totalScore` landen in `skipped`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: Vollständig offline unter Windows, macOS und Linux

## Erweiterungen & fortgeschrittene Nutzung

- **Aufgabentypen & Schwierigkeit anpassen**: `rules/paper-doc-adapter.yaml` kopieren, `values` für `PD-004` füllen und `min`/`max` für `PD-005` (`1`–`5` oder `0`–`100`) anpassen, dann über `rulesFile` laden.
- **Stapelprüfung**: Für viele Prüfungsdateien empfiehlt sich der `ptc`-Modus.

## FAQ

**Warum meldet `PD-006` doppelte Aufgaben-IDs als `warn`?**
Doppelte yotta-/Datenbank-IDs können beim Import bestehende Aufgaben stillschweigend überschreiben.

**Wird eine Abweichung von 0,5 Punkten zu `totalScore` erkannt?**
Ja. `PD-003` nutzt eine Standardtoleranz von `0.01` und meldet auch leere oder nicht-numerische Zellen.

**Sollten Anzeigeindex und Aufgabennummer (`questionNo`) getrennte Spalten sein?**
Ja. Der Index dient der Zeilenangabe, während `questionNo` von `PD-001` geprüft wird.

## Ökosystem & Interoperabilität

`dsh-paper-doc-adapter` gehört zur PerryLink DeepSeek Harness Plugin-Familie (Apache-2.0) und ergänzt `dsh-essay-rubric-check` sowie `dsh-learning-gap-check`. Gesamtkatalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Weitere Hinweise in [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) und [SECURITY.md](SECURITY.md). Lizenziert unter [Apache-2.0](LICENSE).
