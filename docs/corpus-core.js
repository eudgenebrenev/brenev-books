// SPDX-License-Identifier: MIT
export const RELEASE = '2026-12-10.2';
export const SOURCE_RELEASES = ["2026-11-26.1", "2026-11-29.1", "2026-12-10.1", "2026-12-10.2"];
export const REVISION = '453fd7857d64b50dbe80c5430d153b28d91bf661';
export const SOURCE = 'https://huggingface.co/datasets/Brenev/brenev-books/resolve/453fd7857d64b50dbe80c5430d153b28d91bf661';
export const HASHES = {
  "ru": "a855d103984eab109f4dc35142d859358532574646e7e11586ab039f8a75e0ed",
  "en": "a96c6f81f2e56d4178c5ca960042d3daeaf5c0dc59125d04681d297eb07ea0d0",
  "es": "298559190dc5ecab407850bc64ded5d955dac073e5eff70a995bd9c58c21a1fc",
  "ja": "5c1a6247b1dc01d6df4b74042c6e1dde19fd1465918e28f2eac7887b846edb43",
  "ko": "2b29de4960ab517b511528fe90402ed4127594774a7eca283cdea8c43618f8d8",
  "zh": "4da46436b49bc6e8e3aca4aa023d437c6110d0db9411eaa97998d3642ded9234"
};
export function languagePath(language) {
  if(!Object.hasOwn(HASHES,language))throw new Error('Unsupported corpus language.');
  return `brenev-${language}.jsonl.gz`;
}
export function joinSections(sections, catalogue, language) {
  const index=new Map(catalogue.records.map(r=>[r.work_id+'|'+r.language,r]));
  if(index.size!==catalogue.editions || catalogue.records.length!==catalogue.editions || catalogue.editions!==catalogue.works*catalogue.languages.length) throw new Error('The edition catalogue is incomplete.');
  if(sections.length!==catalogue.source_section_counts[language]) throw new Error('The language corpus is incomplete.');
  const result=sections.map(original=>{
    const edition=index.get(original.work_id+'|'+original.language);
    if(!edition || original.language!==language || original.digital_release!==edition.digital_release || !SOURCE_RELEASES.includes(original.digital_release) || original.edition_id!==edition.edition_id) throw new Error('Source edition mismatch.');
    if(original.source_files.pdf.sha256!==edition.source_files.pdf.sha256 || original.source_files.docx.sha256!==edition.source_files.docx.sha256) throw new Error('Source document mismatch.');
    if(original.author_contact.email!=='info@brenev.com' || original.license!=='cc-by-4.0') throw new Error('Source attribution is incomplete.');
    if(!original.creators.some(c=>c.name_latin==='Eudgene Brenev'&&c.entity_type==='human') ||
       !original.creators.some(c=>c.name_latin==='Mira Veyran'&&c.entity_type==='AI persona')) throw new Error('A creator credit is missing.');
    const doi=edition.identifiers.doi;
    if(doi ? edition.links.doi!==`https://doi.org/${doi}` : edition.links.doi)throw new Error('Edition citation mismatch.');
    return {original,edition,searchText:(original.section_title+'\n'+original.text).toLowerCase()};
  });
  if(new Set(result.map(r=>r.original.id)).size!==catalogue.source_section_counts[language] || new Set(result.map(r=>r.original.work_id)).size!==catalogue.works) throw new Error('Duplicate or missing source sections.');
  return result;
}
export function searchSections(rows, query='', book='all') {
  const terms=query.trim().toLowerCase().split(/\s+/u).filter(Boolean);
  return rows.filter(r=>book==='all'||r.edition.book_id===book).map((r,index)=>{
    if(!terms.every(term=>r.searchText.includes(term))) return null;
    let score=0;
    for(const term of terms){let start=0;while((start=r.searchText.indexOf(term,start))!==-1){score++;start+=term.length;}}
    return {row:r,score,index};
  }).filter(Boolean).sort((a,b)=>b.score-a.score||a.index-b.index).map(r=>r.row);
}
export function exportRecord(row) {
  return {...row.original,edition_doi:row.edition.identifiers.doi||null,edition_doi_url:row.edition.links.doi||null,edition_identifier:row.edition.identifiers.doi||row.original.edition_id,
    catalogue_source:'https://eudgenebrenev.github.io/brenev-books/catalog.json'};
}
export function citation(row) {
  return `Eudgene Brenev; Mira Veyran (MIRA; AI coauthor / AI persona). (2026). ${row.original.book_title}. ${row.original.section_title}. ${row.edition.links.doi||row.edition.links.full_text_html}\nDigital source release: ${row.original.digital_release}\nSource: ${row.original.source_url}\nCC BY 4.0. Contact: info@brenev.com · https://brenev.com/contacts.html`;
}
export function excerpt(row,query,length=560) {
  const text=row.original.text;const term=query.trim().toLowerCase().split(/\s+/u).filter(Boolean)[0];
  const found=term?text.toLowerCase().indexOf(term):-1;
  const start=Math.max(0,found-130);const end=Math.min(text.length,start+length);
  return (start?'… ':'')+text.slice(start,end)+(end<text.length?' …':'');
}
