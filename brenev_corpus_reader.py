# SPDX-License-Identifier: MIT
"""Read Brenev book sections with their authorship, source, licence and edition DOI.

Distribution helper prepared with AI assistance. Helper code: reader-LICENSE-MIT.txt.
Book text: CC BY 4.0; third-party material retains its own rights.
"""
from collections import Counter
from copy import deepcopy
from urllib.request import Request, urlopen
import argparse
import gzip
import hashlib
import json

REPOSITORY = "https://huggingface.co/datasets/Brenev/brenev-books"
REVISION = "453fd7857d64b50dbe80c5430d153b28d91bf661"
BASE = REPOSITORY + "/resolve/" + REVISION
SHA256 = {'ru': 'a855d103984eab109f4dc35142d859358532574646e7e11586ab039f8a75e0ed', 'en': 'a96c6f81f2e56d4178c5ca960042d3daeaf5c0dc59125d04681d297eb07ea0d0', 'es': '298559190dc5ecab407850bc64ded5d955dac073e5eff70a995bd9c58c21a1fc', 'ja': '5c1a6247b1dc01d6df4b74042c6e1dde19fd1465918e28f2eac7887b846edb43', 'ko': '2b29de4960ab517b511528fe90402ed4127594774a7eca283cdea8c43618f8d8', 'zh': '4da46436b49bc6e8e3aca4aa023d437c6110d0db9411eaa97998d3642ded9234'}


CATALOG_SHA256 = "1a216c33d79081f77d00bd7aab2d9fff55f0a998357d15dd87e5a11741bc07b3"

def download(path):
    request = Request(BASE + "/" + path, headers={"User-Agent": "Brenev-public-corpus-reader/1.0"})
    with urlopen(request, timeout=60) as response:
        return response.read()

def read_catalogue():
    payload = download("book-catalog.json")
    if hashlib.sha256(payload).hexdigest() != CATALOG_SHA256:
        raise ValueError("Catalogue checksum mismatch")
    catalogue = json.loads(payload)
    index = {(record["work_id"], record["language"]): record for record in catalogue["records"]}
    if len(index) != 72:
        raise ValueError("Expected 72 unique language editions")
    return index

def read_sections(language="en", catalogue=None):
    if language not in SHA256:
        raise ValueError("Supported languages: " + ", ".join(SHA256))
    catalogue = read_catalogue() if catalogue is None else catalogue
    payload = download("brenev-" + language + ".jsonl.gz")
    if hashlib.sha256(payload).hexdigest() != SHA256[language]:
        raise ValueError("The downloaded corpus does not match the pinned release")
    sections = []
    for line in gzip.decompress(payload).decode("utf-8").splitlines():
        original = json.loads(line)
        edition = catalogue[(original["work_id"], original["language"])]
        if original["edition_id"] != edition["edition_id"] or original["digital_release"] != edition["digital_release"]:
            raise ValueError("Source edition or release mismatch")
        if original["language"] != language:
            raise ValueError("Unexpected language")
        if original["source_files"]["pdf"]["sha256"] != edition["source_files"]["pdf"]["sha256"]:
            raise ValueError("Corpus and DOI catalogue refer to different source PDFs")
        if original["source_files"]["docx"]["sha256"] != edition["source_files"]["docx"]["sha256"]:
            raise ValueError("Corpus and catalogue refer to different source DOCX")
        if original["author_contact"]["email"] != "info@brenev.com" or original["license"] != "cc-by-4.0":
            raise ValueError("Missing source attribution or licence")
        identities = {(creator["name_latin"], creator["entity_type"]) for creator in original["creators"]}
        if ("Eudgene Brenev", "human") not in identities or ("Mira Veyran", "AI persona") not in identities:
            raise ValueError("Missing human or AI creator credit")
        section = deepcopy(original)  # Retain every original field, including provenance and figures.
        section["edition_doi"] = edition["identifiers"].get("doi")
        section["edition_doi_url"] = edition["links"].get("doi")
        section["edition_identifier"] = edition["identifiers"].get("doi") or original["edition_id"]
        section["catalogue_source"] = BASE + "/book-catalog.json"
        sections.append(section)
    if len(sections) != 469 or len({s["work_id"] for s in sections}) != 12:
        raise ValueError("Expected 469 sections from twelve books")
    return sections

def search(sections, query, limit=3):
    """Simple local text search; this is a reader, not an AI model or a claim verifier."""
    terms = query.casefold().split()
    if not terms or limit <= 0:
        return []
    def score(section):
        text = (section["section_title"] + " " + section["text"]).casefold()
        return sum(text.count(term) for term in terms)
    ranked = sorted(((score(section), section) for section in sections), key=lambda pair: pair[0], reverse=True)
    return [section for score_value, section in ranked if score_value > 0][:limit]

def format_passage(section, excerpt_chars=None):
    """Return a passage together with its source and both creator credits."""
    credit = "; ".join(creator["name_latin"] + " (" + creator["role"] + ", " + creator["entity_type"] + ")"
                       for creator in section["creators"])
    text = section["text"]
    excerpt_note = ""
    if excerpt_chars is not None and len(text) > excerpt_chars:
        text = text[:excerpt_chars]
        excerpt_note = "\n[Excerpt; read the complete source section at the URL above.]"
    doi_label = section["edition_doi_url"] or "Not assigned; cite the source URL and release"
    return (f"{section['book_title']} — {section['section_title']}\n"
            f"Creators: {credit}\n"
            f"Language: {section['language']}; digital release: {section['digital_release']}\n"
            f"Edition DOI: {doi_label}\n"
            f"Source section: {section['source_url']}\n"
            f"Licence: CC BY 4.0 — {section['license_url']}\n"
            f"Author contact: {section['author_contact']['email']} — {section['author_contact']['url']}\n\n"
            + text + excerpt_note)

def check_release():
    catalogue = read_catalogue()
    all_sections = [section for language in SHA256 for section in read_sections(language, catalogue)]
    identities = {section["id"] for section in all_sections}
    editions = {(section["work_id"], section["language"]) for section in all_sections}
    if len(identities) != 2814 or len(editions) != 72:
        raise ValueError("Incomplete or duplicate corpus")
    results = search([section for section in all_sections if section["language"] == "en"], "identifiability", 3)
    if not results or not all("info@brenev.com" in format_passage(s) and "Mira Veyran" in format_passage(s) for s in results):
        raise ValueError("Attributed search output failed")
    return {"status": "PASS", "languages": len(SHA256), "works": 12, "editions": len(editions),
            "sections": len(identities), "doi_values": len({s["edition_doi"] for s in all_sections if s["edition_doi"]}),
            "chinese_sections_without_assigned_doi": sum(s["language"] == "zh" and s["edition_doi"] is None for s in all_sections),
            "revision": REVISION, "content_pinned_by_sha256": True, "source_pdf_hashes_match_catalogue": True, "source_docx_hashes_match_catalogue": True,
            "attribution_and_contact_preserved": True}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query", nargs="?", default="identifiability")
    parser.add_argument("--language", choices=list(SHA256), default="en")
    parser.add_argument("--limit", type=int, default=3)
    parser.add_argument("--check", action="store_true", help="Verify six public source files, 72 editions and 45 assigned DOI joins")
    args = parser.parse_args()
    if args.check:
        print(json.dumps(check_release(), ensure_ascii=False, indent=2))
    else:
        for section in search(read_sections(args.language), args.query, args.limit):
            print(format_passage(section) + "\n" + "=" * 72 + "\n")

if __name__ == "__main__":
    main()
