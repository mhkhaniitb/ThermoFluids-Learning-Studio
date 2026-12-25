/* Source-level regression test using a DOM/canvas mock, no external packages.
   Run with Node.js: node tools/check_preview.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
function load(file){return [...fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1]}
function test(file){
 const s=load(file),els=new Map(),calls=[];
 const get=id=>{if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',value:'',classList:{toggle(){}},setAttribute(k,v){this[k]=v}});return els.get(id)};
 const c=new Proxy({},{get:(o,p)=>p in o?o[p]:(...v)=>calls.push([p,...v])});
 const ctx=vm.createContext({document:{getElementById:get},window:{htColor:()=> '#555',htMark:(...v)=>calls.push(['marker',...v.slice(1)])},get,canvas:c,console});
 const core=s.slice(s.indexOf("'use strict';"),s.indexOf('function sanitize('));
 // Real control handlers, rendering and commit logic; only browser DOM/canvas and save/toast replaced.
 const controls=s.slice(s.indexOf('function selectField('),s.indexOf('function prepareCanvas('));
 const render=s.slice(s.indexOf('function drawDiagram('),s.indexOf('function feedbackLast('));
 const run=s.slice(s.indexOf('function run(){'),s.indexOf('function submit(){'));
 vm.runInContext(core+`
 function prepareCanvas(){return {ctx:globalThis.canvas,w:400,h:285}}
 function active(){return state.steps[state.active]}
 function accepted(){return active().attempts.at(-1)?.p||SC[state.active].base}
 function current(){return state.mode==='explore'?state.explore:accepted()}
 function draft(){return state.mode==='explore'?state.explore:active().draft}
 function save(){} function toast(){}
 function render(){renderControls();renderOutputs();refreshActionLabels()}
 `+controls+render+run,ctx);
 const evaluate=x=>vm.runInContext(x,ctx);
 evaluate('render()');
 assert(get('controls').innerHTML.includes('disabled'));
 assert(get('controls').innerHTML.includes('specified coating is fixed'));
 assert(get('geometry').innerHTML.includes('5 mm'));
 assert(get('previewStatus').textContent.includes('Experiment pending'));
 assert.equal(get('flowLegend').hidden,true);
 // Run prescribed experiment.
 evaluate('active().prediction="increase";active().reason="Convection area increases";run()');
 assert.equal(evaluate('active().attempts.length'),1);
 assert(get('metrics').innerHTML.includes('43.36'));
 const testedMetrics=get('metrics').innerHTML, testedTemp=get('tempReadout').innerHTML, testedR=get('resistance').innerHTML, testedPlot=get('plotData').innerHTML;
 assert.equal(get('flowLegend').hidden,false);
 // Exact screenshot scenario: user drags thickness 5 -> 29 mm. Prior results remain unchanged.
 get('thicknessRange').value='29';get('thicknessRange').oninput();
 assert.equal(evaluate('draft().t'),29);
 assert.equal(evaluate('accepted().t'),5);
 assert(get('geometry').innerHTML.includes('29 mm')&&get('geometry').innerHTML.includes('39 mm'));
 assert.equal(get('metrics').innerHTML,testedMetrics);assert.equal(get('tempReadout').innerHTML,testedTemp);assert.equal(get('resistance').innerHTML,testedR);assert.equal(get('plotData').innerHTML,testedPlot);
 assert.equal(get('testedThickness').textContent,'5 mm');assert.equal(get('proposedThickness').textContent,'29 mm');
 assert.equal(get('previousOutline').hidden,false);assert.equal(get('flowLegend').hidden,true);
 assert.equal(get('submitBtn').disabled,true);
 assert(!get('plotData').innerHTML.includes('<td>Model sample</td>'));
 // Resizing or changing appearance invokes renderOutputs; draft must remain proposed, thermal state must remain last tested.
 evaluate('renderOutputs()');assert(get('geometry').innerHTML.includes('29 mm'));assert.equal(get('metrics').innerHTML,testedMetrics);
 // Number input responds, returning to tested design removes pending state.
 get('thickness').valueAsNumber=5;get('thickness').oninput();assert.equal(get('flowLegend').hidden,false);assert.equal(get('previousOutline').hidden,true);assert.equal(get('runBtn').disabled,true);
 get('thickness').valueAsNumber=29;get('thickness').oninput();assert.equal(get('flowLegend').hidden,true);
 evaluate('active().prediction="decrease";active().reason="Compare both resistances";run()');
 assert.equal(evaluate('active().attempts.length'),2);assert.equal(evaluate('accepted().t'),29);assert.notEqual(get('metrics').innerHTML,testedMetrics);assert.equal(get('flowLegend').hidden,false);assert.equal(get('previousOutline').hidden,true);
 // Explore refreshes both response and geometry on change.
 evaluate('state.mode="explore";render()');let exp=get('metrics').innerHTML;get('thicknessRange').value='25';get('thicknessRange').oninput();assert(get('geometry').innerHTML.includes('25 mm'));assert.notEqual(get('metrics').innerHTML,exp);assert.equal(get('designComparison').hidden,true);assert(get('plotData').innerHTML.includes('Model sample'));
 // Material change in phase B previews without revealing the new result.
 evaluate('state.mode="challenge";state.active="m2b";render()');let last=get('metrics').innerHTML;get('material').value='0.05';get('material').onchange();
 assert.equal(get('metrics').innerHTML,last);assert.equal(get('flowLegend').hidden,true);
 console.log('PASS:',file,'prescribed trial, drag, number input, redraw, commit, explore and material change.');
}
test(path.join(root,'heat-transfer','concepts','HT-G01-The-Insulation-Paradox.html'));
if(process.argv[2])test(process.argv[2]);
