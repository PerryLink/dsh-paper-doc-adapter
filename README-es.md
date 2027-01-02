# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión de solo lectura

## Descripción general

`dsh-paper-doc-adapter` es un complemento local sin conexión y de solo lectura de DeepSeek Harness (DSH) para equipos de currículo, elaboración de exámenes y evaluación. Lee tablas de exámenes analizadas en JSON o YAML (encabezado del examen más una fila por pregunta) y evalúa las reglas `PD-001`–`PD-008` de `rules/paper-doc-adapter.yaml` (`2026.1`) sobre integridad de número y enunciado, presencia de respuesta o explicación, suma de puntuaciones frente a `totalScore`, vocabulario institucional de tipos de pregunta, rangos de dificultad, unicidad de IDs (como yotta ID), etiquetas de conocimiento y marcadores de plantilla.

> **Aviso de límite de tabla genérica**: El complemento trata los exámenes analizados como tablas genéricas y no inspecciona la estructura interna por tipo de pregunta (como validar opciones múltiples o contar huecos). El rango `0–1` de dificultad es una convención local ajustable. Al no incluirse cláusulas literales de JY/T 0606, todas las reglas tienen un tope de `warn` o `info`.

![Tarjeta de herramienta dsh-paper-doc-adapter](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/PD-001-unsafe.json`) en el chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproducir el resultado esperado sin conexión desde el repositorio:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

Resumen esperado: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (salida completa en `samples/quickstart/expected/result.json`).

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad y suma de puntuaciones (`PD-001`–`PD-003`)**: Verifica `questionNo` y `stem`, comprueba que exista `answer` o `explanation`, y suma las puntuaciones por pregunta frente a `totalScore` (tolerancia por defecto `0.01`).
- **Tipos institucionales y escalas de dificultad (`PD-004`, `PD-005`)**: `PD-004` valida contra tu lista de tipos (vacía por defecto, pasa a `skipped`); `PD-005` comprueba dificultad numérica dentro de `min`–`max` (por defecto `0`–`1`).
- **Unicidad de IDs y detección de marcadores (`PD-006`–`PD-008`)**: Detecta IDs duplicados o vacíos (evitando sobrescrituras silenciosas al importar), verifica etiquetas de conocimiento y detecta marcadores de plantilla.
- **Conjunto de reglas en YAML**: Las 8 reglas se definen en YAML y las reglas no ejecutables se informan con claridad en `skipped`.
- **Sin conexión y sin efectos secundarios**: Sin red, sin llamadas a modelos, sin editar archivos fuente; compatible con `native` y `ptc`.

## Cómo funciona

![Diagrama de flujo dsh-paper-doc-adapter](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

El complemento registra una única herramienta, `paper_doc_adapter`. Analiza la tabla JSON/YAML conservando los encabezados originales mediante `parseTable`, evalúa `PD-001`–`PD-008` y devuelve `issues` (`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`) junto con `skipped`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
| --- | --- | --- |
| `paper_doc_adapter` | Ejecuta comprobaciones estructurales y de suma `PD-001`–`PD-008` en exámenes analizados | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves (incluida `maxBytes`) y la tabla de 8 reglas. Los resultados se muestran en la tarjeta estándar de DSH.

## Configuración

Las claves del complemento (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) se configuran en `cordis.yml` / parche de perfil. Los parámetros de reglas viven en `rules/paper-doc-adapter.yaml`. Detalles completos en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales especificados por el usuario (`writes: []`, `network: false`, `external: []`). Sin red, sin telemetría y sin escritura en disco (ver [PRIVACY.md](PRIVACY.md)).
- **Límite de revisión académica**: Solo comprueba integridad estructural, aritmética de puntuaciones y unicidad de claves; no evalúa calidad pedagógica ni corrección de respuestas.
- **Sin análisis interno por tipo**: No valida rangos de opciones ni huecos de relleno.
- **Tamaño y reglas sin configurar**: Sujeto a `maxBytes` (20 MiB por defecto); `PD-004` vacío, falta de columna ID en `PD-006` o `totalScore` no numérico pasan a `skipped`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Entorno**: Ejecución local sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Personalizar tipos y dificultad**: Copia `rules/paper-doc-adapter.yaml`, completa `values` en `PD-004` y ajusta `min`/`max` en `PD-005` (`1`–`5` o `0`–`100`), cargándolo vía `rulesFile`.
- **Verificación por lotes**: Usa modo `ptc` para validar múltiples archivos de exámenes con menor sobrecarga.

## Preguntas frecuentes

**¿Por qué `PD-006` marca los IDs duplicados como `warn`?**
Los IDs yotta/banco duplicados pueden sobrescribir preguntas existentes silenciosamente al importar.

**¿Se detecta una diferencia de 0,5 puntos frente a `totalScore`?**
Sí. `PD-003` usa tolerancia `0.01` por defecto y también marca celdas vacías o no numéricas.

**¿Deben ir separados el índice de fila y el número de pregunta (`questionNo`)?**
Sí. El índice sirve para localizar filas en el informe, mientras `questionNo` se valida en `PD-001`.

## Ecosistema e interoperabilidad

`dsh-paper-doc-adapter` forma parte de la familia de complementos DeepSeek Harness de PerryLink (Apache-2.0) y se combina con `dsh-essay-rubric-check` y `dsh-learning-gap-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Más detalles en [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md). Licencia [Apache-2.0](LICENSE).
