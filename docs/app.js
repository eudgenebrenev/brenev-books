// SPDX-License-Identifier: MIT
import {RELEASE,SOURCE_RELEASES,REVISION,SOURCE,HASHES,languagePath,joinSections,searchSections,exportRecord,citation,excerpt} from './corpus-core.js';
const $=id=>document.getElementById(id);
let catalogue,hits=[],visible=12,requestId=0;
let activeSearch={query:'',language:'en',book:'all'};
const cached=new Map();
const languages={en:'English',ru:'Русский',es:'Español',ja:'日本語',ko:'한국어',zh:'简体中文'};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function link(url,label){const n=el('a',label);const parsed=new URL(url);if(!['https:','mailto:'].includes(parsed.protocol))throw new Error('Invalid source link.');n.href=parsed.href;if(parsed.protocol==='https:'){n.target='_blank';n.rel='noopener';}return n;}
function sourceLinks(edition,section){const box=el('div',undefined,'link-row');box.append(link(section?.source_url||edition.links.full_text_html,'Read original HTML'),link(edition.links.github_pdf,'PDF'));if(edition.links.doi)box.append(link(edition.links.doi,'Edition DOI'));else box.append(el('span','No DOI assigned; cite this edition’s source URL','hint'));if(edition.links.epub||edition.links.github_epub)box.append(link(edition.links.epub||edition.links.github_epub,'EPUB'));if(edition.links.openalex)box.append(link(edition.links.openalex,'OpenAlex'));return box;}
async function loadLanguage(language){
  if(cached.has(language))return cached.get(language);
  const promise=(async()=>{
    const response=await fetch(`${SOURCE}/${languagePath(language)}`,{credentials:'omit'});
    if(!response.ok)throw new Error(`The ${languages[language]} source download is unavailable (${response.status}).`);
    const bytes=await response.arrayBuffer();
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
    if(hash!==HASHES[language])throw new Error('Download integrity check failed. Use the original source links.');
    if(!('DecompressionStream' in window))throw new Error('This browser cannot unpack the corpus. Use a current browser or the source downloads.');
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const text=await new Response(stream).text();
    const sections=text.split('\n').filter(s=>s.trim()).map(s=>JSON.parse(s));
    return joinSections(sections,catalogue,language);
  })();
  cached.set(language,promise);
  try{return await promise;}catch(error){cached.delete(language);throw error;}
}
function showEdition(){
  $('edition-panel').replaceChildren();
  const book=$('book').value,lang=$('language').value==='all'?'en':$('language').value;
  if(book==='all')return;
  const edition=catalogue.records.find(r=>r.book_id===book&&r.language===lang);
  $('edition-panel').append(el('h2',edition.title),el('p',edition.description),sourceLinks(edition));
}
function render(){
  const box=$('results');box.replaceChildren();
  if(!hits.length)box.append(el('p','No sections match these filters. Try fewer words, another language or Clear search.','empty'));
  for(const row of hits.slice(0,visible)){
    const original=row.original;const card=el('article',undefined,'result');
    card.append(el('p',`${languages[original.language]} · ${row.edition.book_id.toUpperCase()} · source release ${original.digital_release}`,'eyebrow'),el('h2',original.book_title),el('p',original.section_title,'section-title'),el('p',excerpt(row,activeSearch.query),'excerpt'),sourceLinks(row.edition,original));
    const credits=el('p',undefined,'credits');credits.append(el('strong','Eudgene Brenev — human author; Mira Veyran (MIRA) — AI coauthor / AI persona.'),document.createElement('br'),link('mailto:info@brenev.com','info@brenev.com'),document.createTextNode(' · '),link('https://brenev.com/contacts.html','Author contact'),document.createTextNode(' · '),link(original.license_url,'CC BY 4.0'));
    card.append(credits);
    const full=el('details');full.append(el('summary','Read this section as source text'),el('div',original.text,'full-text'));card.append(full);
    const cite=el('details');cite.append(el('summary','Citation and reuse details'));
    const field=el('textarea',citation(row),'citation-box');field.readOnly=true;field.setAttribute('aria-label',`Citation for ${original.section_title}`);
    const button=el('button','Copy citation','quiet');button.type='button';const feedback=el('span','','copy-status');feedback.setAttribute('role','status');
    button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(field.value);feedback.textContent='Citation copied.';}catch{field.focus();field.select();feedback.textContent='Select and copy the citation above.';}});
    const copy=el('div',undefined,'copy-row');copy.append(button,feedback);cite.append(field,copy,el('p',original.third_party_rights||'Third-party materials retain their own rights.','hint'));card.append(cite);box.append(card);
  }
  const shown=Math.min(visible,hits.length);$('status').textContent=`${hits.length.toLocaleString()} matching source sections · showing ${shown.toLocaleString()}${activeSearch.query?' · for “'+activeSearch.query+'”':''}`;
  $('more').hidden=shown>=hits.length;$('export').disabled=!hits.length;box.setAttribute('aria-busy','false');
}
async function run(){
  if(!catalogue)return;
  const token=++requestId;visible=12;$('results').replaceChildren();$('results').setAttribute('aria-busy','true');$('more').hidden=true;$('export').disabled=true;
  const lang=$('language').value,book=$('book').value,query=$('query').value;
  showEdition();$('status').textContent=lang==='all'?'Loading all six verified language files…':`Loading the verified ${languages[lang]} corpus…`;
  try{
    const groups=await Promise.all((lang==='all'?Object.keys(HASHES):[lang]).map(loadLanguage));
    if(token!==requestId)return;
    activeSearch={query,language:lang,book};hits=searchSections(groups.flat(),query,book);render();
    const params=new URLSearchParams({language:lang,book,query});history.replaceState(null,'','#'+params);
  }catch(error){if(token!==requestId)return;hits=[];$('results').setAttribute('aria-busy','false');$('status').textContent=error.message;$('results').append(el('p','The original books and downloads remain available through the source links above. Select another language to try again.','empty'));}
}
$('search-form').addEventListener('submit',event=>{event.preventDefault();run();});
for(const id of ['language','book'])$(id).addEventListener('change',run);
$('clear').addEventListener('click',()=>{$('query').value='';run();});
$('more').addEventListener('click',()=>{visible+=12;render();});
$('export').addEventListener('click',()=>{
  const result={schema:'brenev.attributed-reader-results.v1',catalogue_release:RELEASE,source_digital_releases:[...new Set(hits.map(r=>r.original.digital_release))],pinned_corpus_revision:REVISION,
    ...activeSearch,total_results:hits.length,
    credits:['Eudgene Brenev (human author)','Mira Veyran (MIRA; AI coauthor / AI persona)'],
    contact:{email:'info@brenev.com',url:'https://brenev.com/contacts.html'},license:'CC-BY-4.0',records:hits.map(exportRecord)};
  const blob=new Blob([JSON.stringify(result,null,2)+'\n'],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='brenev-attributed-search-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
try{
  const response=await fetch('catalog.json',{credentials:'omit'});if(!response.ok)throw new Error('The edition catalogue could not be loaded.');catalogue=await response.json();
  if(catalogue.records.length!==catalogue.editions)throw new Error('The edition catalogue is incomplete.');
  for(const row of catalogue.records.filter(r=>r.language==='en'))$('book').add(new Option(row.title,row.book_id));
  const params=new URLSearchParams(location.hash.slice(1));
  if(params.get('language')==='all'||Object.hasOwn(HASHES,params.get('language')))$('language').value=params.get('language');
  if([...$('book').options].some(x=>x.value===params.get('book')))$('book').value=params.get('book');
  $('query').value=params.get('query')||'';await run();
}catch(error){$('status').textContent=error.message;$('results').setAttribute('aria-busy','false');}
