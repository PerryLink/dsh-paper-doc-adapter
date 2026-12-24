# dsh-paper-doc-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,507** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-paper-doc-adapter); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-paper-doc-adapter` es un complemento local, sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a investigación curricular, elaboración de exámenes y operaciones de calificación. Lee una tabla de examen analizada en JSON o YAML (encabezado del examen más una fila por pregunta) y evalúa las reglas `PD-001` a `PD-008` de `rules/paper-doc-adapter.yaml` (`2026.1`), cubriendo integridad de número de pregunta y enunciado, presencia de respuesta/explicación, suma de puntuaciones frente a `totalScore` del encabezado, vocabularios institucionales de tipos de pregunta, rangos de dificultad, unicidad de IDs de pregunta (como yotta ID), etiquetado de puntos de conocimiento y detección de marcadores de posición.

> **Aviso de límite de tabla genérica**: Este complemento trata los exámenes analizados como tablas genéricas y no inspecciona la estructura interna por tipo de pregunta (como emparejar letras de respuesta con opciones o contar espacios en blanco). El rango de dificultad predeterminado `0–1` es una convención local ajustable o desactivable. Como no se incluyen cláusulas literales de JY/T 0606, todas las reglas se limitan a `warn` o `info`.

![dsh-paper-doc-adapter tool card screenshot](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/PD-001-unsafe.json`) en el chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproducir la salida esperada sin conexión desde el directorio del repositorio:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

Resumen esperado: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (salida completa en `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de preguntas y suma de puntuaciones (`PD-001`–`PD-003`)**: Verifica que `questionNo` y `stem` estén rellenados, al menos `answer` o `explanation` esté presente, y que las puntuaciones por pregunta sumen `totalScore` del encabezado (tolerancia predeterminada `0.01`), marcando celdas vacías o no numéricas.
- **Tipos de pregunta institucionales y escalas de dificultad (`PD-004`, `PD-005`)**: `PD-004` comprueba contra tu lista de tipos de pregunta configurada (vacía por defecto, registrada en `skipped`); `PD-005` verifica dificultad numérica dentro de `min`–`max` (predeterminado `0`–`1`).
- **IDs únicos y escaneo de marcadores (`PD-006`–`PD-008`)**: Detecta IDs de pregunta duplicados o ausentes (ignorando espacios para evitar sobrescrituras silenciosas al importar), verifica etiquetas de puntos de conocimiento y escanea enunciados en busca de marcadores de plantilla.
- **Conjunto de reglas basado en datos**: Las 8 reglas residen en YAML con aplicación de citas y topes de severidad al cargar; las reglas no ejecutables se informan transparentemente en `skipped`.
- **Sin conexión y sin efectos secundarios**: No realiza llamadas a red ni modelos, nunca edita archivos fuente y admite ejecución por lotes en modos `native` y `ptc`.

## Cómo funciona

![dsh-paper-doc-adapter workflow diagram](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

El complemento registra una única herramienta, `paper_doc_adapter`. Analiza una tabla de examen en JSON o YAML conservando los encabezados originales, evalúa `PD-001`–`PD-008` de `rules/paper-doc-adapter.yaml` y devuelve `issues` estructurados (con `locator.row`, `locator.column`, `found`, `expected`, `basis` y `fix`) junto con entradas `skipped`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros clave |
|---|---|---|
| `paper_doc_adapter` | Ejecutar comprobaciones estructurales y de suma de puntuaciones `PD-001`–`PD-008` sobre exámenes analizados | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves del complemento (incluida `maxBytes`), la tabla de 8 reglas, parámetros y ejemplos de esquema YAML. El complemento se muestra mediante tarjetas de herramienta estándar de DSH sin paneles UI ni comandos de barra personalizados.

## Configuración

Las claves de complemento (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) pueden configurarse en `cordis.yml` / parches de perfil. Los parámetros por regla (tolerancia de `PD-003`, lista de tipos de `PD-004`, rango de dificultad de `PD-005`, términos de marcador de `PD-008`) residen en `rules/paper-doc-adapter.yaml`. Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`). No realiza solicitudes de red, no envía telemetría y no escribe nada en disco (consulta [PRIVACY.md](PRIVACY.md)).
- **Límite de revisión académica**: Verifica solo integridad estructural, aritmética de puntuaciones y unicidad de claves; no evalúa la calidad de los ítems, la corrección de respuestas ni la validez de la evaluación.
- **Sin análisis estructural por tipo**: No valida rangos de opciones múltiples ni conteo de espacios para rellenar.
- **Límites de tamaño y sin configurar**: Sujeto a `maxBytes` (20 MiB por defecto); `PD-004` (`values` vacío), `PD-006` (columna ID ausente) y `PD-003` (`totalScore` no analizable) se informan en `skipped`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Entorno de ejecución**: Ejecución local completamente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Personalizar tipos de pregunta y escalas de dificultad**: Copia `rules/paper-doc-adapter.yaml`, rellena `values` para `PD-004` y ajusta `min`/`max` para `PD-005` (por ejemplo, `1`–`5` o `0`–`100`), luego cárgalo mediante `rulesFile`.
- **Comprobaciones por lotes de directorio**: Usa el modo `ptc` al validar grandes conjuntos de exámenes analizados para amortizar la sobrecarga del esquema.

## Preguntas frecuentes

**P: ¿Por qué `PD-006` trata los IDs de pregunta duplicados como `warn`?**
R: Los IDs yotta o de banco de preguntas duplicados pueden sobrescribir silenciosamente preguntas existentes al importar, por lo que `PD-006` señala tanto duplicados como IDs en blanco (omitiendo solo si falta la columna ID).

**P: ¿Se detectará una diferencia de 0.5 puntos entre las puntuaciones por pregunta y `totalScore`?**
R: Sí. `PD-003` usa una tolerancia predeterminada de `0.01` y también marca celdas vacías o no numéricas fila por fila.

**P: ¿Deben ser columnas separadas el índice de fila (`序号`) y el número de pregunta (`题号`)?**
R: Sí. `序号` se usa para los localizadores de fila mostrados, mientras `题号` (`questionNo`) se verifica con `PD-001`.

## Ecosistema e interoperabilidad

`dsh-paper-doc-adapter` forma parte de la familia de complementos DeepSeek Harness de PerryLink (99 complementos Apache-2.0) y se combina con complementos educativos como [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check) y [dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md) para más detalles. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
