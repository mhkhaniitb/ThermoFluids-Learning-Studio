/* Shared appearance preferences; independent of game progress and assessment. */
(function(){
 const key='heat-transfer-games-theme-v1';
 const valid=['laboratory','engineering','classroom','monochrome'];
 let current='laboratory';
 try{const stored=localStorage.getItem(key);if(valid.includes(stored))current=stored}catch{}
 const root=document.documentElement;
 root.dataset.theme=current;
 window.htColor=function(name){return getComputedStyle(root).getPropertyValue('--'+name).trim()};
 window.htMark=function(ctx,x,y,type,r,color){
  ctx.save();ctx.beginPath();ctx.lineWidth=2;ctx.strokeStyle=color;ctx.fillStyle=color;
  if(type==='square'){ctx.rect(x-r,y-r,2*r,2*r);ctx.fillStyle=window.htColor('surface');ctx.fill();ctx.stroke()}
  else{ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();ctx.strokeStyle=window.htColor('surface');ctx.stroke()}
  ctx.restore();
 };
 function connect(){
  const picker=document.getElementById('themePicker');
  if(!picker)return;
  picker.value=current;
  picker.addEventListener('change',()=>{
   if(!valid.includes(picker.value))return;
   current=picker.value;root.dataset.theme=current;
   try{localStorage.setItem(key,current)}catch{}
   window.dispatchEvent(new Event('resize')); // redraw responsive canvas illustrations
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',connect);else connect();
})();
