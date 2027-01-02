# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन

## अवलोकन

`dsh-paper-doc-adapter` पाठ्यक्रम अनुसंधान, प्रश्नपत्र निर्माण और मूल्यांकन संचालन के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML पार्स किए गए प्रश्नपत्र तालिका (हेडर + प्रति प्रश्न एक पंक्ति) को पढ़कर `rules/paper-doc-adapter.yaml` (`PD-001`–`PD-008`, `2026.1`) के विरुद्ध प्रश्न संख्या व प्रश्न-पाठ पूर्णता, उत्तर/व्याख्या उपस्थिति, अंक योग बनाम `totalScore`, संस्थागत प्रश्न-प्रकार, कठिनाई सीमा, प्रश्न ID (जैसे yotta ID) अद्वितीयता, ज्ञान-बिंदु टैग और टेम्पलेट प्लेसहोल्डर की पंक्ति-स्तरीय जाँच करता है।

> **सामान्य-तालिका सीमा सूचना**: यह प्लगइन पार्स प्रश्नपत्रों को सामान्य तालिकाओं के रूप में जाँचता है और प्रश्न-प्रकार की आंतरिक संरचना (जैसे विकल्प श्रेणी या रिक्त स्थान गणना) का विश्लेषण नहीं करता। `0–1` कठिनाई सीमा स्थानीय डिफ़ॉल्ट है जिसे बदला जा सकता है। चूँकि JY/T 0606 का मूल पाठ संलग्न नहीं है, सभी नियमों की गंभीरता `warn` या `info` तक सीमित है।

![dsh-paper-doc-adapter टूल कार्ड](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. चैट में बंडल नमूना (`samples/quickstart/input/PD-001-unsafe.json`) चलाएँ:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. स्थानीय रिपॉज़िटरी से ऑफ़लाइन आउटपुट सत्यापित करने के लिए:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

अपेक्षित सारांश: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (पूर्ण विवरण `samples/quickstart/expected/result.json` में)।

![क्विकस्टार्ट स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **प्रश्न पूर्णता और अंक योग जाँच (`PD-001`–`PD-003`)**: `questionNo` व `stem` की उपस्थिति, `answer` या `explanation` का होना, और प्रति-प्रश्न अंकों का हेडर `totalScore` से मिलान (डिफ़ॉल्ट सहिष्णुता `0.01`) सत्यापित करता है।
- **संस्थागत प्रश्न प्रकार व कठिनाई पैमाना (`PD-004`, `PD-005`)**: `PD-004` कॉन्फ़िगर प्रश्न-प्रकार सूची से मिलान करता है (डिफ़ॉल्ट खाली, `skipped`); `PD-005` संख्यात्मक कठिनाई को `min`–`max` (डिफ़ॉल्ट `0`–`1`) में जाँचता है।
- **अद्वितीय ID और प्लेसहोल्डर स्कैन (`PD-006`–`PD-008`)**: आयात के समय ओवरराइट रोकने के लिए डुप्लिकेट या खाली प्रश्न ID (yotta ID) पकड़ता है तथा ज्ञान-बिंदु टैग व प्लेसहोल्डर जाँचता है।
- **डेटा-संचालित नियम पैक**: सभी 8 नियम YAML में रहते हैं और अनिश्चित नियम पारदर्शी रूप से `skipped` में दर्ज होते हैं।
- **पूर्णतः ऑफ़लाइन और सुरक्षित**: कोई नेटवर्क, मॉडल कॉल या फ़ाइल संपादन नहीं; `native` और `ptc` दोनों का समर्थन।

## यह कैसे काम करता है

![dsh-paper-doc-adapter वर्कफ़्लो आरेख](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

प्लगइन एक टूल `paper_doc_adapter` पंजीकृत करता है। यह `parseTable` से मूल कॉलम नाम सुरक्षित रखकर JSON/YAML प्रश्नपत्र तालिका पढ़ता है, `rules/paper-doc-adapter.yaml` के 8 नियम चलाता है और `issues` (`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`) व `skipped` लौटाता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | प्रमुख पैरामीटर |
| --- | --- | --- |
| `paper_doc_adapter` | पार्स किए गए प्रश्नपत्रों पर `PD-001`–`PD-008` संरचना और अंक-योग जाँच चलाएँ | `file`, `material` |

सभी प्लगइन कुंजियाँ (`maxBytes` सहित) और 8 नियम [docs/configuration.md](docs/configuration.md) में दिए गए हैं। परिणाम मानक DSH टूल कार्ड में दिखते हैं।

## कॉन्फ़िगरेशन

प्लगइन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) `cordis.yml` / प्रोफ़ाइल पैच में बदली जा सकती हैं। नियम-स्तरीय पैरामीटर `rules/paper-doc-adapter.yaml` में हैं। पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता-निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क, टेलीमेट्री या डिस्क लेखन नहीं ([PRIVACY.md](PRIVACY.md) देखें)।
- **शैक्षणिक समीक्षा सीमा**: केवल संरचनात्मक पूर्णता, अंकगणित और कुंजी अद्वितीयता जाँचता है; प्रश्न गुणवत्ता या उत्तर शुद्धता का मूल्यांकन नहीं करता।
- **प्रकार-विशेष आंतरिक पार्सिंग नहीं**: बहुविकल्पीय विकल्प श्रेणी या रिक्त-स्थान गणना सत्यापित नहीं करता।
- **आकार व अनकॉन्फ़िगर नियम**: `maxBytes` (डिफ़ॉल्ट 20 MiB) लागू होता है; खाली `PD-004` `values`, अनुपस्थित ID कॉलम या अपठनीय `totalScore` पर नियम `skipped` में जाते हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज प्रबंधक**: `pnpm@11.28.5`
- **रनटाइम**: Windows / macOS / Linux पर पूर्णतः ऑफ़लाइन

## एक्सटेंशन और उन्नत उपयोग

- **प्रश्न प्रकार और कठिनाई पैमाना अनुकूलन**: `rules/paper-doc-adapter.yaml` कॉपी कर `PD-004` `values` और `PD-005` `min`/`max` (`1`–`5` या `0`–`100`) सेट करें तथा `rulesFile` से लोड करें।
- **बैच जाँच**: बड़ी संख्या में प्रश्नपत्र फ़ाइलों की जाँच के लिए `ptc` मोड उपयोगी है।

## अक्सर पूछे जाने वाले प्रश्न

**प्रश्न: `PD-006` डुप्लिकेट प्रश्न ID को `warn` क्यों मानता है?**
उत्तर: डुप्लिकेट yotta/प्रश्न-बैंक ID आयात के समय मौजूदा प्रश्नों को चुपचाप ओवरराइट कर सकते हैं।

**प्रश्न: क्या अंक योग और `totalScore` में 0.5 अंक का अंतर पकड़ा जाएगा?**
उत्तर: हाँ। `PD-003` की डिफ़ॉल्ट सहिष्णुता `0.01` है और खाली या गैर-संख्यात्मक अंक भी पंक्ति-वार रिपोर्ट होते हैं।

**प्रश्न: क्या प्रदर्शन क्रम संख्या और प्रश्न संख्या (`questionNo`) अलग कॉलम होने चाहिए?**
उत्तर: हाँ। क्रम संख्या केवल पंक्ति लोकेटर के लिए है, जबकि औपचारिक प्रश्न संख्या अलग `questionNo` कॉलम में होनी चाहिए।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

`dsh-paper-doc-adapter` PerryLink DeepSeek Harness प्लगइन परिवार (Apache-2.0) का हिस्सा है और `dsh-essay-rubric-check` व `dsh-learning-gap-check` के साथ काम करता है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` क्रमशः `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। अधिक जानकारी के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) और [SECURITY.md](SECURITY.md) देखें। लाइसेंस: [Apache-2.0](LICENSE)।
