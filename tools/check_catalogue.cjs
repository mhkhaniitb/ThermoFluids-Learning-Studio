/* Catalogue validation and ordering regression. Run: node tools/check_catalogue.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(root,'shared','catalogue.js'),'utf8'),ctx);
ctx.rows=JSON.parse(fs.readFileSync(path.join(root,'games.json'),'utf8'));
const run=s=>vm.runInContext(s,ctx);
run('validateRegistry(rows)');
for(const g of ctx.rows){if(g.status==='available'){assert(fs.existsSync(path.join(root,g.file)));if(g.scorm)assert(fs.existsSync(path.join(root,g.scorm)))}}
assert.equal(run('orderGames(rows,"heat-transfer","concepts")[0].id'),'HT-G01');
run('rows.find(g=>g.id==="HT-G04").order=5');assert.equal(run('orderGames(rows,"heat-transfer","concepts")[0].id'),'HT-G04');
assert.throws(()=>run('validateRegistry([...rows,rows[0]])'));
assert.throws(()=>run('validateRegistry([{...rows[0],file:"heat-transfer/concepts/../bad.html"}])'));
assert.throws(()=>run('validateRegistry([{...rows[0],file:""}])'));
for(const name of ['catalogue','manager'])new vm.Script(fs.readFileSync(path.join(root,'shared',name+'.js'),'utf8'));
console.log('Registry validity, published files, stable ID ordering and unsafe path rejection passed.');
