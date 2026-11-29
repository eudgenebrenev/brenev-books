# Brenev Open Books: reading apps, libraries and attributed search

**Eudgene Brenev / Евгений Бренев — human author.**  
**Mira Veyran / Мира Вейран (MIRA) — AI coauthor / AI persona.**  
**Contact: [info@brenev.com](mailto:info@brenev.com) · [Author contact page](https://brenev.com/contacts.html).**

Read **nine complete books in six languages: 54 editions** in Russian, English,
Spanish, Japanese, Korean and Simplified Chinese. Book text and catalogue:
**CC BY 4.0**, including commercial and AI reuse with attribution, source,
licence and change notices. Identify Mira as an AI coauthor / AI persona.
Third-party materials retain their respective rights. Explicitly marked
helper code remains MIT.

## Read and download

- [Author library: full HTML, original PDF and Word](https://brenev.com/).
- [All 54 EPUB editions](https://eudgenebrenev.github.io/brenev-books/epubs.html).
- [Library catalogue with language and title filters](https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/).
- [Hugging Face library collection: corpus and reader](https://huggingface.co/collections/Brenev/brenev-open-books-54-editions-in-6-languages).
- [Full structured corpus: 1,632 source sections](https://huggingface.co/datasets/Brenev/brenev-books).

Все книги доступны бесплатно. При использовании сохраняйте авторство,
роль ИИ-соавтора, ссылку на источник и лицензию. Контакт автора: **info@brenev.com**.

全部 9 本书均有简体中文版本，可免费阅读。使用时请注明作者、人工智能共同作者、来源和
CC BY 4.0 许可。联系作者：**info@brenev.com**。

## Add the library to a reading app

In a compatible reading application, choose **Add OPDS catalogue** and paste:

```text
https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/opds
```

The feed provides 54 book cards, six language filters, free EPUB/PDF downloads,
both creator credits, the explicit AI role, source releases, licensing and
author contact. [OPDS 2.0 / JSON](https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/opds.json)
is also available. For example, append `?lang=zh` for the nine Chinese editions.

## Library harvesting

OAI-PMH 2.0 base URL:

```text
https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/oai
```

- [Identify](https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/oai?verb=Identify)
- [All 54 Dublin Core records](https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/oai?verb=ListRecords&metadataPrefix=oai_dc)
- [Language and work sets](https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/oai?verb=ListSets)
- [Full source catalogue](https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/catalog.json)

OAI records identify Eudgene Brenev as the human creator and Mira as an AI
contributor. Each record includes direct full-text PDF/HTML links, source
release, CC BY 4.0 and author contact. The 45 assigned DOIs identify the exact
language editions. **The nine Chinese-edition DOIs are not assigned**: cite the
Chinese source URL and release instead of another language's DOI.

The interface is openly available for harvesting. Availability does not
establish inclusion in an outside index or an AI model's training corpus.

## Run the reading and citation notebook

[Download the tested notebook](https://brenev-open-books-catalog.extraordinaryjasmine5.chatgpt.site/Read_search_cite_Brenev_books.ipynb)
or use `Kaggle_read_search_cite_Brenev_books.ipynb` in this repository.
Import the file into Kaggle and attach
[Brenev Books dataset, version 3](https://www.kaggle.com/datasets/eudgenebrenev/brenev-books-45-editions-in-5-languages/versions/3).
The legacy dataset URL mentions 45 editions; version 3 contains all 54.

The notebook runs on CPU without API keys or network access when the dataset
is attached. It verifies 17 published checksums, displays all 54 editions,
searches the six source languages, and exports full records with every
original field, creator credits, source links, contact, licence and exact DOI
where assigned. Its Chinese example returns 31 sections for `叠加` in
*The Limit of Superposition*. Book material remains CC BY 4.0; helper code MIT.

Questions, corrections and collaboration: **info@brenev.com**.
