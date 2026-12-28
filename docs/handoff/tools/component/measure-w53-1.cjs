// Focused W53.1 measurement (N-01, N-02, N-03 · Master Record Detail Layout, People, History, Weekly Release 2026-W53.1).
// node measure-w53-1.cjs INPUT.html OUTPUT.json (no unrelated demo changes).
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1800,height:1200}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);await p.evaluate(()=>HANDOFF.ready);await p.evaluate(()=>HANDOFF.setWidth(1440,900));
const app=await(await p.locator('#app').elementHandle()).contentFrame(),meta=await p.evaluate(()=>({hash:HANDOFF.meta.hash,items:HANDOFF.meta.components.filter(x=>['N-01','N-02','N-03'].includes(x.id))})),items={},missing=[];
const table=async()=>await(await app.locator('iframe.shared-grid-instance:visible').first().elementHandle()).contentFrame();
const find=async target=>{const [,scope,raw]=target.match(/^([at]):(.*)$/),state=raw.match(/:(hover|focus|focusin)$/)?.[1]||'',sel=state?raw.slice(0,-state.length-1):raw;return {frame:scope==='a'?app:await table(),sel,state};};
for(const c of meta.items){
 await p.evaluate(id=>HANDOFF.run(id,{quick:true}),c.id);await p.waitForTimeout(260);const out={rows:[],states:[]};
 const read=async({label,target},full)=>{const {frame,sel,state}=await find(target);let l=frame.locator(sel).filter({visible:true}).first();
  if(state==='hover'&&/^th\S+ /.test(sel))await frame.locator(sel.split(' ')[0]).hover();
  if(!await l.count()){missing.push(c.id+' · '+label+' · '+target);return;}
  if(state==='hover')await l.hover({timeout:4000});if(state==='focus'){await p.keyboard.press('Shift');await l.focus();}if(state==='focusin')await l.locator('input').first().focus();if(state)await p.waitForTimeout(220);
  const v=await l.evaluate((e,full)=>HANDOFF_MEASURE(e,full),full);(full?out.rows:out.states).push({label,target,...v});if(state){await p.mouse.move(1790,1190);await p.waitForTimeout(60);}};
 for(const m of c.measure)await read(m,true);for(const s of c.states)await read(s,false);items[c.id]=out;}
await b.close();if(missing.length||errors.length){console.error('Not measured:\n'+missing.join('\n'),errors);process.exit(1);}
fs.writeFileSync(process.argv[3],JSON.stringify({hash:meta.hash,at:new Date().toISOString(),viewport:'1440 × 900px',items},null,1));console.log('Measured',Object.keys(items).length,'components');
})().catch(e=>{console.error(e);process.exit(1);});
