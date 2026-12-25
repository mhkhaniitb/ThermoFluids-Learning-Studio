'use strict';
(function(){
 const $=id=>document.getElementById(id);
 let data=null,dirty=false;
 const setMessage=text=>{$('message').textContent=text};
 const markDirty=()=>{dirty=true;setMessage('Changes are local. Export games.json when ready.')};
 function options(select,values){select.replaceChildren();for(const [value,text] of values){const e=element('option',text);e.value=value;select.append(e)}}
 options($('domainFilter'),Object.entries(DOMAINS).map(([k,v])=>[k,v.name]));
 $('domainFilter').value='heat-transfer';
 function setCategories(){options($('categoryFilter'),DOMAINS[$('domainFilter').value].categories.map(v=>[v,CATEGORY[v]]));render()}
 function visible(){return orderGames(data||[],$('domainFilter').value,$('categoryFilter').value)}
 function field(label,key,e,type,opts){
  const l=element('label',label,'field'),input=element(type==='textarea'?'textarea':type==='select'?'select':'input');
  if(type==='select')options(input,opts);else if(type!=='textarea')input.type=type;
  input.value=e[key]??'';
  if(key==='order'){input.min=0;input.step=1}
  // Published paths and IDs are stable; planned entries can acquire their first path.
  if(key==='id'||((key==='file'||key==='scorm')&&e._lockedPaths?.includes(key)))input.readOnly=true;
  input.addEventListener('input',()=>{e[key]=key==='order'?(input.value===''?null:Number(input.value)):input.value;markDirty()});
  l.append(input);return l;
 }
 function move(index,delta){
  const rows=visible(),to=index+delta;if(to<0||to>=rows.length)return;
  [rows[index],rows[to]]=[rows[to],rows[index]];
  rows.forEach((e,i)=>e.order=(i+1)*10);markDirty();render();
 }
 function render(){
  const out=$('entries');out.replaceChildren();if(!data)return;
  const rows=visible();if(!rows.length){out.append(element('p','No entries yet. Add the first game for this category.','empty'));return}
  rows.forEach((e,i)=>{
   const card=element('article',undefined,'card manager-card'),head=element('header'),label=element('h3',String(i+1)+'. '+e.id),actions=element('div',undefined,'actions');
   for(const [text,delta,disabled] of [['↑ Move up',-1,i===0],['↓ Move down',1,i===rows.length-1]]){
    const button=element('button',text);button.type='button';button.disabled=disabled;button.addEventListener('click',()=>move(i,delta));actions.append(button)
   }
   head.append(label,actions);card.append(head);
   const fields=element('div',undefined,'manager-fields');
   fields.append(field('Permanent ID','id',e,'text'),field('Title','title',e,'text'),field('Display order','order',e,'number'),field('Version','version',e,'text'),field('Status','status',e,'select',Object.entries(STATUS)),field('Description','description',e,'textarea'),field('HTML path (repository relative)','file',e,'text'),field('SCORM ZIP path (optional)','scorm',e,'text'));
   card.append(fields);out.append(card)
  })
 }
 function install(rows){
  data=validateRegistry(rows).map(e=>({...e,_lockedPaths:['file','scorm'].filter(k=>!!e[k]&&e.status==='available')}));
  $('editor').disabled=false;$('exportRegistry').disabled=false;dirty=false;setCategories();setMessage(data.length+' entries loaded.')
 }
 $('domainFilter').addEventListener('change',setCategories);$('categoryFilter').addEventListener('change',render);
 $('addEntry').addEventListener('click',()=>{
  const domain=$('domainFilter').value,category=$('categoryFilter').value,prefix=DOMAINS[domain].prefix+'-'+(category==='labs'?'VL':'G'),rows=visible();
  const n=Math.max(0,...data.filter(e=>e.id.startsWith(prefix)).map(e=>Number(e.id.slice(prefix.length))))+1,id=prefix+String(n).padStart(2,'0');
  data.push({id,title:'New activity',domain,category,order:Math.max(0,...rows.map(e=>Number(e.order)||0))+10,version:'',status:'planned',description:'',file:'',scorm:'',_lockedPaths:[]});markDirty();render()
 });
 async function reload(){
  if(dirty&&!confirm('Discard local unexported changes?'))return;
  try{install(await loadRegistry(''))}catch(e){setMessage('Could not load hosted catalogue. Select the extracted games.json using Import above. '+e.message)}
 }
 $('reloadRegistry').addEventListener('click',reload);
 $('importRegistry').addEventListener('change',async()=>{
  const file=$('importRegistry').files[0];if(!file)return;
  if(dirty&&!confirm('Discard local unexported changes?')){$('importRegistry').value='';return;}
  try{install(JSON.parse(await file.text()))}catch(e){setMessage('Import failed: '+e.message)}
  $('importRegistry').value='';
 });
 $('exportRegistry').addEventListener('click',()=>{
  try{
   const rows=validateRegistry(data.map(({_lockedPaths,...e})=>e)).sort((a,b)=>Object.keys(DOMAINS).indexOf(a.domain)-Object.keys(DOMAINS).indexOf(b.domain)||a.category.localeCompare(b.category)||a.order-b.order||a.id.localeCompare(b.id));
   const url=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)+'\n'],{type:'application/json'})),a=element('a');a.href=url;a.download='games.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);dirty=false;setMessage('games.json exported. Upload it to the repository root to publish the catalogue.')
  }catch(e){setMessage('Cannot export: '+e.message)}
 });
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
 reload();
})();
