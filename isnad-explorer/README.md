# Isnād Explorer · مستكشف الأسانيد

A buildless, bilingual research workspace at **https://ismaa3iil.fyi/isnad-explorer/**.

The October 2026 research snapshot contains 380 catalogue entries, 125 source-register entries (not necessarily distinct works), and 32 network models. The four source collections cover ʿAmmār, ʿUthmān’s garment, Ibn Sabaʾ, and reports of burning attributed to ʿAlī.

## Read before interpreting the scores

- The number is **conditional functioning-path reliability**, not a calibrated posterior probability of historical authenticity.
- Legacy comparison graphs contain composite nodes and incomplete passage-level links.
- The garment model has 78 operationally weighted nodes pending review. Unknown sources, missing geographical classifications, and assumed source partitions are marked.
- A mursal source added to a model is an assumption, not an attested person. Silence about witnessing does not establish non-attendance.
- Original passages retain their source language. English reading summaries are editorial aids, not complete translations.
- The declared source cutoff is before 656 AH / 1258 CE, with related and uncertain material separately labelled. Author death dates are not publication dates.

## Use and reproduce

The site has no runtime dependencies, account requirement, or backend. It stores selected entry IDs and the interface language in the visitor’s browser.

```sh
python -m http.server 8765
# Open http://localhost:8765/
node --test tools/test-explorer.mjs
python tools/rebuild_models.py
```

Serving through HTTP is needed for the JSON data and module worker; opening `index.html` through `file://` is insufficient.

`data/model-inputs.json` is the portable input for regenerating the exact circuits. `data/manifest.json` records original input filenames and SHA-256 hashes without local filesystem paths. `data/catalogue.json` preserves the source passages, locators, original notes, and external source links.

## Interface

Arabic/English navigation, research-question map, full-text and narrator search, local selections, three-column textual comparison, interactive SVG networks and node inspection, worker-based live weight calculations, selected-entry recalculation for explicitly coded paths, regional ablations, saved comparison tables, uniform-weight curves, source/coverage registers, and terminal-narrator chronology.

The initial comparison results are kept separate from visitor experiments. A visual path filter does not change the network score. Explicitly enabling selected-entry recalculation does.

## منهج القراءة

الأعداد لسجلات الفهرس وليست لشهادات مستقلة. النسب مؤشرات سلامة نقل مشروطة بالرسم والأوزان. التصنيفات المؤقتة والمصادر المجهولة المفترضة ليست حقائق تاريخية مثبتة. تحفظ النصوص الأصلية والاختلافات، وتعرض حدود التغطية والتأريخ بجانب النتائج.

Research by Ismail Hammoudeh, prepared with AI assistance. Primary source authors and works are credited in the catalogue. This release does not add a new blanket licence to third-party editions or source interfaces.
