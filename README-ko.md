# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-paper-doc-adapter`는 교육 연구, 문항 출제 및 채점 운영을 위한 DeepSeek Harness(DSH) 오프라인 로컬 읽기 전용 플러그인입니다. JSON 또는 YAML 형식의 파싱된 시험지 테이블(시험지 헤더 + 문항별 1행)을 읽어 버전 관리 규칙 세트 `rules/paper-doc-adapter.yaml`(`PD-001`–`PD-008`, `2026.1`)에 따라 문항 번호와 발문 구비, 정답/해설 기재, 문항 배점 합계와 `totalScore` 일치 여부, 기관 문항 유형 어휘, 난이도 구간, 문항 ID(yotta ID 등) 고유성, 지식점 태그 및 템플릿 자리표시자 잔류를 행·열 단위로 점검합니다.

> **일반 테이블 점검 경계 안내**: 본 플러그인은 파싱된 시험지를 일반 테이블로 점검하며 객관식 보기 범위나 빈칸 수 등 유형별 내부 구조는 분석하지 않습니다. 기본 난이도 범위 `0–1`은 로컬 관례로 조정할 수 있습니다. JY/T 0606 원문은 포함되지 않으므로 모든 규칙의 심각도는 `warn` 또는 `info`로 제한됩니다.

![dsh-paper-doc-adapter 도구 카드](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. 내장 샘플(`samples/quickstart/input/PD-001-unsafe.json`)을 채팅에서 실행합니다:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. 로컬 저장소에서 예상 결과를 오프라인으로 재현하려면:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

예상 요약: `paper_doc_adapter: 1 issue(s)`, `skipped: 1`(전체 출력은 `samples/quickstart/expected/result.json` 참고).

![빠른 시작 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **문항 요소 및 배점 합산 점검(`PD-001`–`PD-003`)**: `questionNo`와 `stem` 필수 여부, `answer` 또는 `explanation` 기재 여부, 문항 배점 합계와 헤더 `totalScore` 일치 여부(기본 오차 `0.01`)를 확인합니다.
- **기관 문항 유형 및 난이도 척도(`PD-004`, `PD-005`)**: `PD-004`는 기관 유형 목록을 검증하며(기본값 비어 있음, `skipped`), `PD-005`는 난이도가 `min`–`max`(기본 `0`–`1`) 범위 내 숫자인지 검사합니다.
- **고유 ID 및 자리표시자 스캔(`PD-006`–`PD-008`)**: 가져오기 시 덮어쓰기를 막기 위해 중복/공백 문항 ID(yotta ID 등)를 탐지하고 지식점 태그와 템플릿 자리표시자를 검사합니다.
- **규칙과 코드 분리**: 8개 규칙은 YAML에 선언되며 실행 불가 규칙은 `skipped`로 투명하게 보고됩니다.
- **완전 오프라인 및 무부작용**: 네트워크·모델 호출·파일 쓰기가 없으며 `native`와 `ptc` 일괄 점검을 지원합니다.

## 작동 방식

![dsh-paper-doc-adapter 워크플로](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

단일 도구 `paper_doc_adapter`를 등록합니다. `parseTable`로 원본 열 이름을 유지한 채 JSON/YAML 시험지 테이블을 읽고 `rules/paper-doc-adapter.yaml`의 8개 규칙을 평가해 구조화된 `issues`(`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`)와 `skipped`를 반환합니다.

## 명령, 도구 및 UI

| 도구 | 역할 | 주요 매개변수 |
| --- | --- | --- |
| `paper_doc_adapter` | 파싱된 시험지 테이블에 대해 `PD-001`–`PD-008` 구조 및 배점 일관성 점검 실행 | `file`, `material` |

전체 설정 키(`maxBytes` 포함)와 8개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요. 결과는 표준 DSH 도구 카드로 표시됩니다.

## 구성

플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`)는 `cordis.yml` / 프로필 패치에서 조정할 수 있습니다. 규칙별 매개변수는 `rules/paper-doc-adapter.yaml`에 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 사용자가 지정한 로컬 파일만 읽습니다(`writes: []`, `network: false`, `external: []`). 네트워크, 텔레메트리, 디스크 쓰기가 없습니다([PRIVACY.md](PRIVACY.md) 참고).
- **교육 검토 경계**: 구조 완비성, 배점 합산, ID 고유성만 확인하며 문항 품질이나 정답 정확성은 평가하지 않습니다.
- **유형별 내부 구조 미분석**: 객관식 보기 범위나 빈칸 수 등은 검사하지 않습니다.
- **크기 및 미구성 규칙**: `maxBytes`(기본 20 MiB) 제한이 적용되며 `PD-004`의 `values` 공백, `PD-006` ID 열 누락, `PD-003` `totalScore` 파싱 불가 시 `skipped`에 기록됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: Windows / macOS / Linux (완전 오프라인)

## 확장 및 고급 사용

- **기관 문항 유형 및 난이도 조정**: `rules/paper-doc-adapter.yaml`을 복사해 `PD-004` `values`와 `PD-005` `min`/`max`(`1`–`5` 또는 `0`–`100`)를 수정한 뒤 `rulesFile`로 불러옵니다.
- **대량 디렉터리 점검**: 다수의 시험지 파일을 일괄 점검할 때는 `ptc` 모드가 유리합니다.

## FAQ

**Q: `PD-006`이 중복 문항 ID를 `warn`으로 강조하는 이유는 무엇인가요?**
A: 동일한 yotta/문항은행 ID가 중복되면 가져오기 시 기존 문항이 묵시적으로 덮어쓰일 수 있기 때문입니다.

**Q: 문항 배점 합계가 `totalScore`와 0.5점 차이 나면 탐지되나요?**
A: 네. `PD-003` 기본 허용 오차는 `0.01`이며 빈 값이나 비숫자 배점 셀도 행별로 보고됩니다.

**Q: 표시용 순번과 정식 문항 번호(`questionNo`)를 분리해야 하나요?**
A: 네. 표시용 순번은 행 위치 표시에 쓰이고 정식 문항 번호는 별도의 `questionNo` 열에 두어야 합니다.

## 생태계 및 상호운용성

`dsh-paper-doc-adapter`는 PerryLink DeepSeek Harness 플러그인 제품군(Apache-2.0)의 일부이며 `dsh-essay-rubric-check`, `dsh-learning-gap-check` 등과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다. 자세한 내용은 [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md)를 확인하세요. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
