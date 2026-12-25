'use strict';
const DOMAINS={
 'fluid-mechanics':{name:'Fluid Mechanics',prefix:'FM',categories:['concepts','labs']},
 'thermodynamics':{name:'Thermodynamics',prefix:'TD',categories:['concepts']},
 'heat-transfer':{name:'Heat Transfer',prefix:'HT',categories:['concepts','labs']}
};
const STATUS={available:'Available',planned:'Planned','in-development':'In development'};
const CATEGORY={concepts:'Concept games',labs:'Virtual laboratories'};
function validateRegistry(data){
 if(!Array.isArray(data))throw Error('The registry must be a JSON array.');
 const ids=new Set(),paths=new Set(),required=['id','title','domain','category','order','version','status','description','file','scorm'];
 for(const e of data){
  if(!e||typeof e!=='object'||required.some(k=>!(k in e)))throw Error('Every entry must include all registry fields.');
  if(!Object.hasOwn(DOMAINS,e.domain)||!DOMAINS[e.domain].categories.includes(e.category))throw Error('Invalid domain or category: '+e.id);
  const pre=DOMAINS[e.domain].prefix+'-'+(e.category==='labs'?'VL':'G');
  if(typeof e.id!=='string'||!new RegExp('^'+pre+'[0-9]{2,}'+(e.category==='concepts'?'(?:[.][1-9][0-9]*)?':'')+'$').test(e.id)||ids.has(e.id))throw Error('Invalid or duplicate ID: '+e.id);
  ids.add(e.id);
  for(const k of ['title','version','description','file','scorm'])if(typeof e[k]!=='string')throw Error('Invalid '+k+': '+e.id);
  if(!e.title.trim()||!Number.isInteger(e.order)||e.order<0||!Object.hasOwn(STATUS,e.status))throw Error('Invalid title, order or status: '+e.id);
  for(const [k,ext] of [['file','.html'],['scorm','.zip']])if(e[k]){
   const folder=k==='file'?e.domain+'/'+e.category+'/':e.domain+'/scorm/';
   if(!e[k].startsWith(folder)||!e[k].endsWith(ext)||!/^[-A-Za-z0-9_./]+$/.test(e[k])||e[k].split('/').some(p=>p==='..'||p==='.'||!p)||paths.has(e[k]))throw Error('Invalid or duplicate '+k+' path: '+e.id);
   paths.add(e[k]);
  }
  if(e.status==='available'&&(!e.file||!e.version.trim()))throw Error('Available games require an HTML path and version: '+e.id);
 }
 return data;
}
const orderGames=(data,domain,category)=>data.filter(g=>g.domain===domain&&(!category||g.category===category)).sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id));
async function loadRegistry(root=''){
 const response=await fetch(root+'games.json',{cache:'no-store'});
 if(!response.ok)throw Error('Unable to load games.json ('+response.status+').');
 return validateRegistry(await response.json());
}
function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function gameCard(g,root){
 const card=element('article',undefined,'card'),meta=element('div',undefined,'meta');
 meta.append(element('span',STATUS[g.status],'badge '+g.status),element('span',g.id+(g.version?' · V'+g.version:'')));
 card.append(meta,element('h3',g.title),element('p',g.description,'muted'));
 if(g.status==='available'){
  const actions=element('div',undefined,'actions');
  function link(label,path,download,primary){const a=element('a',label,'btn'+(primary?' primary':''));a.href=root+path;if(download)a.download='';actions.append(a)}
  link(g.category==='labs'?'Open lab':'Play game',g.file,false,true);link('Download HTML',g.file,true,false);if(g.scorm)link('SCORM 1.2',g.scorm,true,false);
  card.append(actions);
 }
 return card;
}
async function initCatalogue(){
 const target=document.querySelector('[data-catalogue]');if(!target)return;
 const domain=target.dataset.catalogue,root=target.dataset.root;
 function render(data){
  if(domain==='home'){
   for(const d of Object.keys(DOMAINS)){
    const rows=orderGames(data,d),n=rows.filter(g=>g.status==='available').length;
    const el=document.getElementById('count-'+d);if(el)el.textContent=n+' available · '+rows.filter(g=>g.status!=='available').length+' planned / in development';
   }
   return;
  }
  target.replaceChildren();
  for(const category of DOMAINS[domain].categories){
   const rows=orderGames(data,domain,category);
   target.append(element('h2',CATEGORY[category]));
   if(!rows.length){target.append(element('p','No releases yet. New learning activities will appear here as they are added.','empty'));continue}
   const grid=element('div',undefined,'studio-grid');
   for(const g of rows)grid.append(gameCard(g,root));
   target.append(grid);
  }
 }
 try{render(await loadRegistry(root))}
 catch(e){
  document.getElementById('catalogueError').textContent='Catalogue could not load. If opening locally, select the extracted games.json below, or use a local web server. '+e.message;
  const input=document.getElementById('localRegistry');input.hidden=false;input.addEventListener('change',async()=>{
   try{render(validateRegistry(JSON.parse(await input.files[0].text())));document.getElementById('catalogueError').textContent='Local catalogue loaded.'}
   catch(e){document.getElementById('catalogueError').textContent=e.message}
  });
 }
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',initCatalogue);
