---
title: Brenev Books — Read, Search, Cite
emoji: 📚
colorFrom: red
colorTo: gray
sdk: static
app_file: index.html
pinned: false
license: mit
datasets: [Brenev/brenev-books]
short_description: 54 editions with credits, sources and author contact
---

# Brenev Books — Read, search and cite

**Eudgene Brenev / Евгений Бренев — human author.**

**Mira Veyran / Мира Вейран (MIRA) — AI coauthor / AI persona.**

**Contact: info@brenev.com · https://brenev.com/contacts.html**

This reader searches 1,632 complete source sections from nine books in Russian, English,
Spanish, Japanese, Korean and Simplified Chinese: 54 language editions.
The original 45 edition DOIs are retained; the nine Chinese edition DOIs are unassigned.
Chinese citations use their actual source URL and release, never another language DOI.

Book text and catalogue: **CC BY 4.0**, https://creativecommons.org/licenses/by/4.0/.
Anyone may share, adapt and reuse the authors' book text, including commercially and
with AI, with attribution, source, licence and change notices. Third-party materials
retain their rights. Reader code: **MIT** (`LICENSE.txt`); this does not relicense books.

## Source-preserving retrieval

- Keyword search runs locally in the visitor's browser.
- Every original JSON source field is preserved in exports, including creator roles,
  public contact, provenance, mathematical structures, figure references and source hashes.
- Source PDF and DOCX hashes, edition IDs, languages and per-edition release are checked.
- All six gzip source downloads are pinned to a verified dataset commit and checked by SHA-256.
- Citation, both creator credits and author contact appear beside every result.
- The prior five language source files remain byte-for-byte unchanged at release 2026-11-26.1.
  The Chinese source release is 2026-11-29.1. No new DOI is asserted by this reader.

Dataset: https://huggingface.co/datasets/Brenev/brenev-books

PDF, Word and text mirrors: https://github.com/eudgenebrenev/brenev-books

Standalone reader: https://brenev-brenev-books-reader.static.hf.space/index.html

Reader mirror and nine bilingual reading guides:
https://brenev-open-books-reader.extraordinaryjasmine5.chatgpt.site/

45 original EPUB editions: https://github.com/eudgenebrenev/brenev-books/releases/tag/epub-2026-11-28.1

Source citations: `CITATION.cff`, `catalog.json`, `llms.txt`.
Metadata/reader update: 2026-11-29.1. Distribution preparation used Codex.
The author reports ideas developed with MIRA and earlier illustrations/translations
using ChatGPT Sol 6.1. The complete model-by-model task history and independent
native-speaker proofreading of the newly supplied Chinese files are not established.
Publication and retrieval do not establish scientific peer review or model training.

Nine Chinese EPUBs and exact Chinese TXT/JSONL bundle: https://github.com/eudgenebrenev/brenev-books/releases/tag/chinese-2026-11-29.1 . Together with the 45 original EPUB formats, epubs.json and epubs.html now list 54 editions. All-language catalogue: https://sites.google.com/view/brenev-open-books . Additional reader: https://eudgenebrenev.github.io/brenev-books/ . Metadata revision: 2026-11-29.2.
