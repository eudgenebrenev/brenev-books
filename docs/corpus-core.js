// SPDX-License-Identifier: MIT
export const RELEASE = '2026-11-29.1';
export const SOURCE_RELEASES = ['2026-11-26.1','2026-11-29.1'];
export const REVISION = 'adae564756609363d44f4e1bb1c5b0efcaf1e1f2';
export const SOURCE = `https://huggingface.co/datasets/Brenev/brenev-books/resolve/${REVISION}`;
export const HASHES = {
  ru:'9e43d851bb7d8f9710a9c8492016cbb6f282af26bd00b835f24213bc012b1aa4',
  en:'d3961da61c77c83d4ad1982b937e62959903553b14f47387d05c7cdd4d9a2c7d',
  es:'700dd5021221a48ec3cc23b7e05e2bb9f08bb49318c00321df0bd23031ae0384',
  ja:'a32c7e2c9cc7429c5bc81d6eb27d41f4f036f9ea3793f355455929504dd52554',
  ko:'9c7769c944406445054a61a956975416a6c9c1638e853802aa7b187e23fa9644',
  zh:'1efbaaf2821fa46937a3f5f977ea0fcfb934ca865368ce97d75af02e1870c15e'
};
export function languagePath(language) {
  if(!Object.hasOwn(HASHES,language))throw new Error('Unsupported corpus language.');
  return (language==='zh'?'':'data/')+`brenev-${language}.jsonl.gz`;
}
export function joinSections(sections, catalogue, language) {
  const index=new Map(catalogue.records.map(r=>[r.work_id+'|'+r.language,r]));
  if(index.size!==catalogue.editions || catalogue.editions!==54 || catalogue.records.length!==54) throw new Error('The edition catalogue is incomplete.');
  if(sections.length!==272) throw new Error('The language corpus is incomplete.');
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
  if(new Set(result.map(r=>r.original.id)).size!==272 || new Set(result.map(r=>r.original.work_id)).size!==9) throw new Error('Duplicate or missing source sections.');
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
    catalogue_source:'https://huggingface.co/datasets/Brenev/brenev-books/blob/main/book-catalog.json'};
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
