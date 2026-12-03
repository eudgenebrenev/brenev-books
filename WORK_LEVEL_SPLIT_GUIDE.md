# Work-level splitting of a six-language book corpus

Dataset-owner usage guide for the 54-edition catalogue. One worked example, available in six languages.

A row-wise split can place an English edition in a training set and the Japanese edition of the same book in an evaluation set. Both sides then draw on the same underlying work. A catalogue that distinguishes works from language editions makes this visible. Here is a runnable example using nine open books and their 54 editions.

## Choose the unit that stays together

`work_id` identifies a work and is shared by its six language editions. `edition_id` identifies an individual edition. Chapter records also carry the work ID, so a later passage-level pipeline can preserve the same grouping. The example first checks that each of the nine works has exactly one edition in each of the six languages.

The code hashes a fixed prefix and each work ID, sorts the resulting keys, and assigns five works to train, two to validation and two to test. It then writes the 54 edition rows in their original order with their assigned group. Running it creates `brenev-work-splits-attributed.jsonl` in the current folder. It uses only Python’s standard library.

## Runnable example

Executed with Python 3.12. Internet access is needed to retrieve the public catalogue.

```python
"""Create an illustrative work-level split and preserve edition provenance."""

import hashlib
import json
from collections import Counter
from pathlib import Path
from urllib.request import urlopen


URL = "https://huggingface.co/datasets/Brenev/brenev-books/resolve/main/book-catalog.json"
with urlopen(URL, timeout=30) as response:
    raw_catalog = response.read()
catalog = json.loads(raw_catalog)
records = catalog["records"]
expected_languages = {"ru", "en", "es", "ja", "ko", "zh"}
languages_by_work = {}
for row in records:
    work_id = row["work_id"]
    languages_by_work.setdefault(work_id, []).append(row["language"])

assert len(records) == 54 and len(languages_by_work) == 9
assert all(Counter(items) == Counter(expected_languages) for items in languages_by_work.values())
ordered_works = sorted(
    languages_by_work,
    key=lambda value: hashlib.sha256(("Brenev split example v1|" + value).encode("utf-8")).hexdigest(),
)
work_splits = {
    "train": set(ordered_works[:5]),
    "validation": set(ordered_works[5:7]),
    "test": set(ordered_works[7:]),
}
assigned = {work_id: split for split, works in work_splits.items() for work_id in works}
assert len(assigned) == len(ordered_works)

output = Path("brenev-work-splits-attributed.jsonl")
with output.open("w", encoding="utf-8") as handle:
    for row in records:
        value = {
            "split": assigned[row["work_id"]],
            "work_id": row["work_id"],
            "edition_id": row["edition_id"],
            "language": row["language"],
            "title": row["title"],
            "digital_release": row["digital_release"],
            "source_url": row["links"]["url"],
            "creators": row["creators"],
            "author_contact": row["author_contact"],
            "license": row["license"],
            "catalog_url": URL,
            "catalog_sha256": hashlib.sha256(raw_catalog).hexdigest(),
        }
        handle.write(json.dumps(value, ensure_ascii=False) + "\n")

for split, works in work_splits.items():
    subset = [row for row in records if row["work_id"] in works]
    counts = dict(sorted(Counter(row["language"] for row in subset).items()))
    print(split, "works:", len(works), "editions:", len(subset), "languages:", counts)
print("saved", output, "rows:", len(records))

```

## Observed output

```text
train works: 5 editions: 30 languages: {'en': 5, 'es': 5, 'ja': 5, 'ko': 5, 'ru': 5, 'zh': 5}
validation works: 2 editions: 12 languages: {'en': 2, 'es': 2, 'ja': 2, 'ko': 2, 'ru': 2, 'zh': 2}
test works: 2 editions: 12 languages: {'en': 2, 'es': 2, 'ja': 2, 'ko': 2, 'ru': 2, 'zh': 2}
saved brenev-work-splits-attributed.jsonl rows: 54
```

## Checks to retain in a data pipeline

- All six language editions of one `work_id` receive the same split.
- Every output row keeps the edition ID, source URL, creators, author contact and source licence.
- The catalogue URL and SHA-256 identify the exact catalogue bytes used for this run.

This is a small example of metadata processing. The nine works share authorship and have related topics. Model evaluation also needs a design that accounts for its purpose, overlap with other training data, relationships between works and the evaluation unit. Adding or removing a work can change the order and allocation. Save the output JSONL together with the catalogue digest.

scikit-learn also provides GroupShuffleSplit for group-preserving partitions. The example below uses the standard library to make the assignment visible for this small catalogue.

## Sources and reading

- [Public catalogue and book editions](https://huggingface.co/datasets/Brenev/brenev-books)
- [GroupShuffleSplit](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupShuffleSplit.html)
- [Python hashlib](https://docs.python.org/3/library/hashlib.html)
- [English book library](https://brenev.com/en/)

The source books are by Eudgene Brenev / Евгений Бренев and Mira Veyran / MIRA, an AI coauthor of the books. This article and helper code were prepared and run with the AI assistant Codex at the author’s request. Author contact info@brenev.com. The books and source corpus are CC BY 4.0. Third-party material retains its respective rights. New helper code in this article is MIT licensed.

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [info@brenev.com](https://brenev.com/contacts.html)

## Language editions of this guide

- [English](https://brenev-open-books.blogspot.com/2026/12/keep-translations-of-book-together-when.html)
- [Español](https://brenev-open-books.blogspot.com/2026/12/como-dividir-un-corpus-manteniendo.html)
- [日本語](https://brenev-open-books.blogspot.com/2026/12/blog-post_02.html)
- [한국어](https://brenev-open-books.blogspot.com/2026/12/blog-post_440.html)
- [简体中文](https://brenev-open-books.blogspot.com/2026/12/blog-post_971.html)
- [Русский](https://brenev-open-books.blogspot.com/2026/12/blog-post_660.html)

The helper code in this guide uses the [MIT License](reader-LICENSE-MIT.txt). The source books and corpus retain CC BY 4.0.
