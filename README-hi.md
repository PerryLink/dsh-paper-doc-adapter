# dsh-paper-doc-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,507** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-paper-doc-adapter); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-paper-doc-adapter` पाठ्यक्रम शोध, परीक्षा निर्माण और ग्रेडिंग संचालन के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML पार्स की गई परीक्षा-पत्र तालिका (पेपर हेडर और प्रति प्रश्न एक पंक्ति) पढ़ता है और प्रश्न संख्या व स्टेम पूर्णता, उत्तर/व्याख्या उपस्थिति, हेडर `totalScore` के विरुद्ध अंक योग, संस्थागत प्रश्न-प्रकार शब्दावली, कठिनाई रेंज, प्रश्न आईडी (जैसे yotta ID) अद्वितीयता, ज्ञान-बिंदु टैगिंग और टेम्पलेट प्लेसहोल्डर पहचान के लिए `rules/paper-doc-adapter.yaml` (`2026.1`) के `PD-001` से `PD-008` नियमों का मूल्यांकन करता है।

> **सामान्य-तालिका सीमा सूचना**: यह प्लगइन पार्स किए गए परीक्षा पत्रों को सामान्य तालिकाओं के रूप में देखता है और प्रति-प्रश्न-प्रकार आंतरिक संरचना (जैसे विकल्पों से उत्तर अक्षर मिलाना या रिक्त स्थान गिनना) की जाँच नहीं करता। डिफ़ॉल्ट `0–1` कठिनाई रेंज एक स्थानीय परंपरा है जिसे बदला या बंद किया जा सकता है। चूँकि शब्दशः JY/T 0606 खंड शामिल नहीं हैं, सभी नियम `warn` या `info` तक सीमित रहते हैं।

![dsh-paper-doc-adapter tool card screenshot](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## त्वरित आरंभ

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. चैट में बंडल किया गया क्विकस्टार्ट नमूना (`samples/quickstart/input/PD-001-unsafe.json`) चलाएँ:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. रिपॉज़िटरी डायरेक्टरी से ऑफ़लाइन अपेक्षित आउटपुट पुनरुत्पादित करने के लिए:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

अपेक्षित सारांश: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (पूर्ण आउटपुट `samples/quickstart/expected/result.json` में)।

![Quickstart screenshot](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **प्रश्न पूर्णता और अंक योग (`PD-001`–`PD-003`)**: सत्यापित करता है कि `questionNo` और `stem` दोनों भरे हों, कम से कम `answer` या `explanation` मौजूद हो, और प्रति-प्रश्न अंक हेडर `totalScore` के बराबर हों (डिफ़ॉल्ट सहिष्णुता `0.01`), साथ ही खाली या गैर-संख्यात्मक अंक सेल चिह्नित करता है।
- **संस्थागत प्रश्न प्रकार और कठिनाई पैमाने (`PD-004`, `PD-005`)**: `PD-004` आपकी कॉन्फ़िगर प्रश्न-प्रकार सूची से जाँचता है (डिफ़ॉल्ट खाली, `skipped` में रिपोर्ट); `PD-005` `min`–`max` (डिफ़ॉल्ट `0`–`1`) में संख्यात्मक कठिनाई सत्यापित करता है।
- **अद्वितीय आईडी और प्लेसहोल्डर स्कैनिंग (`PD-006`–`PD-008`)**: डुप्लिकेट या गायब प्रश्न आईडी का पता लगाता है (आयात पर ओवरराइट रोकने हेतु स्पेस अनदेखा), ज्ञान-बिंदु टैग जाँचता है और स्टेम में टेम्पलेट प्लेसहोल्डर खोजता है।
- **डेटा-आधारित नियमसेट**: सभी 8 नियम लोड-टाइम उद्धरण व गंभीरता-सीमा प्रवर्तन के साथ YAML में हैं; अनिष्पाद्य नियम पारदर्शी रूप से `skipped` में दिखते हैं।
- **ऑफ़लाइन और शून्य दुष्प्रभाव**: कोई नेटवर्क या मॉडल कॉल नहीं, स्रोत फ़ाइलें नहीं बदलता, और `native` व `ptc` दोनों बैच मोड समर्थित हैं।

## कार्यप्रणाली

![dsh-paper-doc-adapter workflow diagram](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

प्लगइन एकल टूल `paper_doc_adapter` पंजीकृत करता है। यह मूल कॉलम हेडर बनाए रखते हुए JSON या YAML परीक्षा तालिका पार्स करता है, `rules/paper-doc-adapter.yaml` के `PD-001`–`PD-008` का मूल्यांकन करता है और `skipped` प्रविष्टियों के साथ संरचित `issues` (`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`) लौटाता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | प्रमुख पैरामीटर |
|---|---|---|
| `paper_doc_adapter` | पार्स परीक्षा पत्रों पर `PD-001`–`PD-008` संरचनात्मक और अंक-योग जाँच चलाएँ | `file`, `material` |

सभी प्लगइन कुंजियों (`maxBytes` सहित), 8-नियम तालिका, नियम पैरामीटर और YAML स्कीमा उदाहरणों के लिए [docs/configuration.md](docs/configuration.md) देखें। प्लगइन कस्टम UI पैनल या स्लैश कमांड जोड़े बिना मानक DSH टूल कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

प्लगइन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) `cordis.yml` / प्रोफ़ाइल पैच में कॉन्फ़िगर की जा सकती हैं। नियम-स्तरीय पैरामीटर (`PD-003` सहिष्णुता, `PD-004` प्रश्न-प्रकार सूची, `PD-005` कठिनाई रेंज, `PD-008` प्लेसहोल्डर शब्द) `rules/paper-doc-adapter.yaml` में रहते हैं। पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता-निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क अनुरोध, टेलीमेट्री या डिस्क लेखन नहीं (देखें [PRIVACY.md](PRIVACY.md))।
- **शैक्षणिक समीक्षा सीमा**: केवल संरचनात्मक पूर्णता, अंक अंकगणित और कुंजी अद्वितीयता सत्यापित करता है; आइटम गुणवत्ता, उत्तर सटीकता या मूल्यांकन वैधता का मूल्यांकन नहीं करता।
- **प्रति-प्रकार संरचनात्मक पार्सिंग नहीं**: बहुविकल्पीय विकल्प रेंज या रिक्त-स्थान स्लॉट गिनती सत्यापित नहीं करता।
- **आकार और अनकॉन्फ़िगर सीमाएँ**: `maxBytes` (डिफ़ॉल्ट 20 MiB) के अधीन; `PD-004` (खाली `values`), `PD-006` (गायब ID कॉलम) और `PD-003` (अपार्स `totalScore`) `skipped` में रिपोर्ट होते हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज प्रबंधक**: `pnpm@11.7.0`
- **रनटाइम**: Windows, macOS और Linux पर पूर्णतः ऑफ़लाइन स्थानीय निष्पादन

## एक्सटेंशन और उन्नत उपयोग

- **प्रश्न प्रकार और कठिनाई पैमाने अनुकूलित करें**: `rules/paper-doc-adapter.yaml` कॉपी करें, `PD-004` के लिए `values` भरें और `PD-005` के लिए `min`/`max` (जैसे `1`–`5` या `0`–`100`) बदलें, फिर `rulesFile` से लोड करें।
- **बैच डायरेक्टरी जाँच**: स्कीमा ओवरहेड कम करने के लिए बड़े परीक्षा-पत्र सेट सत्यापित करते समय `ptc` मोड का उपयोग करें।

## अक्सर पूछे जाने वाले प्रश्न

**प्र: `PD-006` डुप्लिकेट प्रश्न आईडी को `warn` क्यों मानता है?**
उ: डुप्लिकेट yotta/प्रश्न-बैंक आईडी आयात पर मौजूदा प्रश्नों को चुपचाप ओवरराइट कर सकते हैं, इसलिए `PD-006` डुप्लिकेट और खाली दोनों आईडी चिह्नित करता है।

**प्र: क्या प्रति-प्रश्न अंकों और `totalScore` के बीच 0.5-अंक का अंतर पकड़ा जाएगा?**
उ: हाँ। `PD-003` डिफ़ॉल्ट `0.01` सहिष्णुता का उपयोग करता है और पंक्ति-दर-पंक्ति खाली या गैर-संख्यात्मक अंक सेल भी चिह्नित करता है।

**प्र: क्या प्रदर्शन पंक्ति सूचकांक (`序号`) और प्रश्न संख्या (`题号`) अलग कॉलम होने चाहिए?**
उ: हाँ। `序号` प्रदर्शित पंक्ति लोकेटर के लिए उपयोग होता है, जबकि `题号` (`questionNo`) की जाँच `PD-001` करता है।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

`dsh-paper-doc-adapter` PerryLink DeepSeek Harness प्लगइन परिवार (99 Apache-2.0 प्लगइन) का हिस्सा है और [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check) व [dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check) जैसे शिक्षा प्लगइन के साथ जुड़ता है। पूर्ण कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। अधिक विवरण के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) और [SECURITY.md](SECURITY.md) देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
