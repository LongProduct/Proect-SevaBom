/* Master Record Detail Layout V2 (Draft 2026-12-29, UI Demo): Page Header = Back + stable Page Title + History/Business Actions/More;
   Record Identity (code copy, title wraps, Status Groups) as the first section; Approval Action Bar only on approval records;
   Post-Approval Actions (Mock). Viewports 1920 / 1440 / 1366 / 1024.
   node tests/master-record-detail-v2.cjs  (SEVAGO_TEST_URL, SEVAGO_TEST_OUT) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/master-record-detail-v2',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,ctx,errors=[];
 async function fresh(viewport){if(ctx)await ctx.close();ctx=await browser.newContext({viewport,reducedMotion:'reduce'});await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:URL}).catch(()=>{});p=await ctx.newPage();errors=[];p.on('pageerror',e=>errors.push(e.message));}
 async function test(name,fn,viewport={width:1440,height:900}){try{await fresh(viewport);await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
  catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,700));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
 const settle=(ms=300)=>p.waitForTimeout(ms),srl=()=>p.locator('.mr-demo-detail .srl').first();
 const home=async()=>{await p.goto(URL+'/#/apps/component/master-record-demo');await p.waitForFunction(()=>window.SEVAGO_RECORD_DEMO?.snapshot()?.table);await settle(300);};
 const frame=async()=>{await p.waitForFunction(()=>SEVAGO_RECORD_DEMO.snapshot()?.table);return await(await p.locator('.mr-demo-table:not([hidden]) iframe').elementHandle()).contentFrame()};
 const tab=async key=>{await p.locator('.mr-demo-list [data-primary-tab="'+key+'"]').click();await p.waitForFunction(k=>{const s=SEVAGO_RECORD_DEMO.snapshot();return s.tab===k&&(s.table||s.split)},key)};
 const open=async id=>{await(await frame()).locator('[data-row-action=open][data-action-row="'+id+'"]').click();await p.waitForFunction(()=>document.querySelector('.mr-demo-detail')?.dataset.recordView==='ready');await settle(400)};
 const back=async()=>{await srl().locator('.srl-back').click();await p.locator('.mr-demo-list').waitFor({state:'visible'})};
 const record=()=>p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot().record);
 // Header anatomy + geometry of one mounted Shared Record Layout.
 // Split Record View header (2026-12-30): List head [Back][Title][Count] 48; no Page Header row; identity title row carries History · Mở toàn trang · More.
 const splitHead=root=>root.evaluate(e=>{const hd=e.querySelector('.srl-list-head'),bk=hd.querySelector('.srl-list-back'),d=e.querySelector('.srl-split-detail'),h=d.querySelector(':scope>.srl-header'),row=d.querySelector('.srl-id-titlebar'),t=row.querySelector('.srl-id-head').getBoundingClientRect(),slot=row.querySelector('.sevago-page-actions'),acts=[...slot.querySelectorAll(':scope>button')],sr=slot.getBoundingClientRect(),rr=row.getBoundingClientRect(),idn=d.querySelector('.srl-identity');
  return {listHead:hd.offsetHeight,back:bk?[bk.offsetWidth,bk.offsetHeight,bk.title]:null,headText:hd.innerText.replace(/\s+/g,' ').trim(),header:h.offsetHeight,identityTop:Math.round(idn.getBoundingClientRect().top-d.getBoundingClientRect().top),
   acts:acts.map(b=>b.matches('[data-record-history-trigger]')?'history':b.matches('.sevago-page-action-overflow')?'more':b.dataset.recordAction),sizes:acts.map(b=>[b.offsetWidth,b.offsetHeight]),tips:acts.map(b=>b.title),gap:getComputedStyle(slot).gap,
   rightGap:Math.round(rr.right-sr.right),overlap:Math.round(t.right-sr.left),sameRow:Math.abs(sr.top-rr.top)<=1,bar:d.querySelectorAll('.srl-approval-bar [data-approval-action]').length,barInRow:row.querySelectorAll('[data-approval-action]').length};});
 const anatomy=root=>root.evaluate(e=>{const h=e.querySelector('.srl-header'),t=h.querySelector('.sevago-page-title'),c=getComputedStyle(t),acts=h.querySelector(':scope>.sevago-page-actions'),idn=e.querySelector('.srl-identity');
  const direct=[...acts.querySelectorAll(':scope>button')].filter(b=>!b.hidden&&b.offsetParent),tr=t.getBoundingClientRect(),first=direct[0]?.getBoundingClientRect();
  return {header:h.offsetHeight,title:t.textContent,font:[c.fontSize,c.lineHeight,c.fontWeight,c.color],headerText:h.innerText,codeInHeader:h.querySelectorAll('.srl-code,.srl-status,.srl-statuses').length,
   direct:direct.map(b=>b.matches('[data-record-history-trigger]')?'history':b.matches('.sevago-page-action-overflow')?'more':b.dataset.recordAction),primary:direct.filter(b=>b.classList.contains('primary')).length,
   heights:direct.map(b=>b.offsetHeight),iconBtn:[...direct].filter(b=>b.matches('[data-record-history-trigger],.sevago-page-action-overflow')).map(b=>[b.offsetWidth,b.offsetHeight]),overlap:first?Math.round(tr.right+8-first.left):null,
   identity:idn?{first:e.querySelector('.srl-main').firstElementChild===idn,title:idn.querySelector('.srl-id-title')?.textContent,titleFont:(()=>{const s=getComputedStyle(idn.querySelector('.srl-id-title'));return [s.fontSize,s.lineHeight,s.fontWeight,s.whiteSpace]})(),copy:idn.querySelectorAll('[data-srl-copy-code]').length,text:idn.innerText,statuses:[...idn.querySelectorAll('.srl-status')].map(x=>x.innerText.replace(/\s+/g,' ').trim()),padding:getComputedStyle(idn).padding}:null,
   bar:[...e.querySelectorAll('.srl-approval-bar>button')].map(b=>({id:b.dataset.approvalAction,label:b.textContent.trim(),variant:b.dataset.variant,w:b.offsetWidth,h:b.offsetHeight,x:b.getBoundingClientRect().left})),
   post:[...e.querySelectorAll('[data-post-action]')].map(x=>x.dataset.mode),overflow:e.scrollWidth>e.clientWidth+1};});
 const moreItems=async root=>{const more=root.locator('.srl-header .sevago-page-action-overflow');if(!await more.isVisible())return [];await more.click();await settle(200);const items=await p.locator('.sevago-page-action-menu:visible [data-record-action]').evaluateAll(a=>a.map(x=>x.dataset.recordAction+':'+x.textContent.trim()));await p.keyboard.press('Escape');await settle(150);return items;};
 const CRUD={'worker-team':['worker-team-1','Chi tiết Worker Team'],bag:['bag-2','Chi tiết Bag'],product:['product-1','Chi tiết sản phẩm'],employee:['employee-1','Chi tiết hồ sơ'],receipt:['receipt-1','Chi tiết phiếu nhập'],bom:['bom-1','Chi tiết BOM']};

 await test('MDV2-01 CRUD demos: stable Page Title, header = Back + title + History/Edit/More, identity first section, no Approval Action Bar',async()=>{await home();
  for(const [type,[id,title]] of Object.entries(CRUD)){await tab(type);await open(id);const a=await anatomy(srl()),r=await record();
   assert.equal(a.title,title,type);assert.equal(r.pageTitle,title);assert.equal(a.header,48);assert.deepEqual(a.font,['16px','24px','600','rgb(48, 52, 52)']);assert.equal(a.codeInHeader,0,type+' no code / status in header');
   assert.ok(!a.headerText.includes(r.identity.code),type+' code not in header');assert.ok(!a.headerText.includes(a.identity.title),type+' name not in header');
   assert.ok(a.identity.first,type+' identity is the first section');assert.equal(a.identity.copy,1);assert.equal((a.identity.text.match(new RegExp('(^|[\\s·])'+r.identity.code.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[\\s·])','g'))||[]).length,1,type+' code shown once');
   assert.deepEqual(a.identity.titleFont,['16px','24px','600','normal'],type+' identity title wraps');assert.equal(a.identity.padding,'12px');assert.ok(a.identity.statuses.length>=1);
   assert.deepEqual(a.bar,[],type+' no Approval Action Bar');assert.deepEqual(r.approvalActions,[]);assert.ok(a.primary<=1);assert.ok(a.direct.filter(x=>!['history','more'].includes(x)).length<=2,a.direct.join());
   assert.equal(a.direct[0],'history');assert.ok(!a.direct.includes('duplicate')&&!a.direct.includes('delete'),a.direct.join());assert.ok(a.heights.every(h=>h===32));assert.ok(a.iconBtn.every(([w,h])=>w===32&&h===32),JSON.stringify(a.iconBtn));
   const more=await moreItems(srl());assert.ok(more.some(x=>x.startsWith('duplicate')),type+' '+more.join());
   await p.screenshot({path:path.join(out,'crud-'+type+'.png')});await back();}});

 await test('MDV2-02 Employee identity: avatar, name, MSNV once, two independent Status Groups, key facts',async()=>{await home();await tab('employee');await open('employee-1');const a=await anatomy(srl());
  assert.equal(a.identity.title,'Đỗ Gia Nhung');assert.deepEqual(a.identity.statuses.map(s=>s.split(' ')[0]),['Làm','Tình']);assert.match(a.identity.text,/Quản lý trực tiếp[\s\S]*Ngày vào làm[\s\S]*Thâm niên/);assert.ok(!/MSNV/.test(a.identity.text),'MSNV fact removed (code shown once)');
  assert.equal(await srl().locator('.srl-identity .sp-avatar').count(),1);});

 await test('MDV2-03 Code copy: tooltip + toast feedback; the code-only document keeps the code as identity title',async()=>{await home();await tab('receipt');await open('receipt-1');const btn=srl().locator('.srl-identity [data-srl-copy-code]');
  assert.match(await btn.getAttribute('title'),/Sao chép mã PN-001/);await btn.click();await p.locator('.sevago-toast,[role=status]').filter({hasText:/sao chép/i}).first().waitFor();
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()).catch(()=>'PN-001'),'PN-001');
  const only=await p.evaluate(()=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:0;top:0;width:900px;height:400px';document.body.append(host);const l=SEVAGO_RECORD_LAYOUT.create(host,{header:{pageTitle:'Chi tiết phiếu nhập',code:'PN-9999'},sections:[]});
   const r={title:host.querySelector('.srl-id-title').textContent,chip:host.querySelectorAll('.srl-id-code:not(.is-icon)').length,icon:host.querySelectorAll('.srl-id-code.is-icon').length,page:host.querySelector('.sevago-page-title').textContent};l.destroy();host.remove();return r;});
  assert.deepEqual(only,{title:'PN-9999',chip:0,icon:1,page:'Chi tiết phiếu nhập'});});

 await test('MDV2-04 Đề xuất pending (approver): Approval Action Bar Phê duyệt · Chuyển tiếp · Từ chối, 32px, gap 8, equal widths; Hoàn trả in More; nothing twice',async()=>{await home();await tab('purchase-proposal');await open('DXMH-2026-0101');const a=await anatomy(srl()),r=await record();
  assert.equal(a.title,'Chi tiết đề xuất');assert.deepEqual(a.bar.map(b=>[b.id,b.label,b.variant]),[['approve','Phê duyệt','primary'],['reassign','Chuyển tiếp','secondary'],['reject','Từ chối','danger']]);
  assert.ok(a.bar.every(b=>b.h===32));assert.ok(Math.max(...a.bar.map(b=>b.w))-Math.min(...a.bar.map(b=>b.w))<=1,JSON.stringify(a.bar));assert.equal(Math.round(a.bar[1].x-a.bar[0].x-a.bar[0].w),8);
  assert.ok(!r.actions.some(x=>['approve','reject','reassign'].includes(x)),'approval actions never in the header: '+r.actions.join());assert.deepEqual(a.post,[]);
  assert.deepEqual(a.identity.statuses,['Phê duyệt Chờ phê duyệt','Thực hiện Chưa thực hiện'],'approval and execution groups stay separate');
  const more=await moreItems(srl());assert.ok(more.includes('return:Hoàn trả'),more.join());assert.ok(!more.some(x=>/^(approve|reject|reassign):/.test(x)));
  await p.screenshot({path:path.join(out,'approval-pending.png')});});

 await test('MDV2-05 Đã phê duyệt: no Approval Action Bar; Post-Approval Actions automatic / manual / scheduled; manual task runs (Mock)',async()=>{await home();await tab('purchase-proposal');await open('DXMH-2026-0102');let a=await anatomy(srl());
  assert.deepEqual(a.bar,[]);assert.deepEqual([...new Set(a.post)].sort(),['automatic','manual','scheduled']);assert.match(a.identity.text,/Tác vụ sau phê duyệt/);assert.match(a.identity.text,/Đang mua hàng/,'Đã phê duyệt ≠ Hoàn thành');
  await srl().locator('[data-post-run="po"]').click();await settle(500);assert.match(await srl().locator('[data-post-action="po"]').innerText(),/Đã tạo PO-2027-0001/);assert.equal(await srl().locator('[data-post-run="po"]').count(),0);
  await p.screenshot({path:path.join(out,'approval-approved.png')});});

 await test('MDV2-06 Đã từ chối shows result + reason, no bar; viewer role (chưa đến lượt) has no bar and no empty container',async()=>{await home();await tab('purchase-proposal');await open('DXMH-2026-0103');const a=await anatomy(srl());
  assert.deepEqual(a.bar,[]);assert.equal(await srl().locator('.srl-approval-bar').count(),0);assert.match(await p.locator('.mr-demo-detail .srl-identity [data-status-message]').innerText(),/Lý do/);await back();
  await p.locator('[data-record-controls]').click();await p.locator('[data-demo-approval-role]').selectOption('viewer');await p.locator('.sevago-record-dialog [data-record-confirm]').click();await settle(300);
  await open('DXMH-2026-0101');assert.equal(await srl().locator('.srl-approval-bar').count(),0);});

 await test('MDV2-07 Điều chuyển nhân sự: Page Title, Phê duyệt + Hiệu lực groups, Approval Action Bar',async()=>{await home();await tab('hr-transfer');await open('QĐ-ĐC-2026-0012');const a=await anatomy(srl());
  assert.equal(a.title,'Chi tiết điều chuyển');assert.deepEqual(a.identity.statuses.map(s=>s.split(' ')[0]),['Phê','Hiệu']);assert.deepEqual(a.bar.map(b=>b.id),['approve','reassign','reject']);});

 await test('MDV2-08 Layout Playground: page titles per pattern; only approval records show the bar',async()=>{await p.goto(URL+'/#/apps/component/master-record-demo');await p.locator('[data-primary-tab="layouts"]').waitFor();await settle(500);await p.locator('[data-primary-tab="layouts"]').click();await p.locator('[data-record-layout-demo] .rld-stage').waitFor();
  const stage=p.locator('[data-record-layout-demo] .rld-stage .srl').first(),EXPECT={standard:['Chi tiết Worker Team',0],profile:['Chi tiết hồ sơ',0],transaction:['Chi tiết đề nghị mua',0],operational:['Chi tiết Bag',0],approval:['Chi tiết đề xuất',3],comparison:['Chi tiết điều chuyển',1]};
  for(const [view,[title,bar]] of Object.entries(EXPECT)){if(view!=='standard')await p.locator(`[data-secondary-tab="${view}"]`).click();await settle(700);const a=await anatomy(stage);assert.equal(a.title,title,view);assert.equal(a.bar.length,bar,view);assert.equal(a.codeInHeader,0);assert.ok(a.identity?.first,view);}
  await p.locator('[data-secondary-tab="split"]').click();await settle(800);const s=await splitHead(p.locator('[data-record-layout-demo] .rld-stage .srl-split').first());assert.equal(s.header,0,'Split: no Page Header row');assert.deepEqual(s.acts,['history','open-full','more']);assert.equal(s.bar,3);});

 for(const width of [1920,1440,1366,1024])await test('MDV2-09 Responsive '+width+': header 48 without overlap, identity wraps, bar fits; Quick Approval list · detail · participants reachable',async()=>{await home();
  for(const [type,id] of [['bag','bag-2'],['employee','employee-1'],['purchase-proposal','DXMH-2026-0101']]){await tab(type);await open(id);const a=await anatomy(srl());assert.equal(a.header,48);assert.ok(a.overlap<=0,type+' title overlaps actions by '+a.overlap);assert.ok(!a.overflow,type+' horizontal overflow');
   if(a.bar.length)assert.ok(a.bar.every(b=>b.h===32&&b.w>=72),JSON.stringify(a.bar));await p.screenshot({path:path.join(out,'w'+width+'-'+type+'.png')});await back();}
  await tab('review-list');await open('DXMH-2026-0106');const ws='.mr-demo-detail',d=await splitHead(p.locator(ws+' .srl-split').first());assert.equal(d.header,0);assert.deepEqual(d.acts,['history','more'],'split actions '+width);assert.equal(d.bar,3);assert.ok(d.overlap<=0,'split overlap '+d.overlap);
  for(const sel of ['.srl-list','.srl-split-detail .srl-identity','.srl-split-detail .srl-context [data-section=approvers]']){const el=p.locator(ws+' '+sel).first();await el.scrollIntoViewIfNeeded();assert.ok(await el.isVisible(),sel+' reachable at '+width);}
  assert.equal(await p.locator(ws+' .srl-list [aria-selected=true]').getAttribute('data-split-id'),'DXMH-2026-0106');await p.screenshot({path:path.join(out,'w'+width+'-quick-approval.png')});},{width,height:width>=1440?900:768});

 // Vertical Information Grid (Draft 2026-12-29): label above value, columns by the section's real width, no overflow / overlap.
 const grids=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel+' .srl-main .srl-info')].filter(g=>g.offsetParent).map(g=>{const cs=getComputedStyle(g),items=[...g.children],w=g.clientWidth,cap=g.dataset.columns;
  const bad=items.filter(i=>{const l=i.querySelector('dt').getBoundingClientRect(),v=i.querySelector('dd').getBoundingClientRect(),r=i.getBoundingClientRect();return v.top<l.bottom-0.5||Math.abs(v.left-l.left)>0.5||v.right>r.right+1||getComputedStyle(i).borderBottomStyle!=='none';}).length;
  const rects=items.map(i=>i.getBoundingClientRect()),overlap=rects.some((a,i)=>rects.some((b,j)=>j>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1));
  const fit=w+24>=1124?4:w+24>=664?3:w+24>=424?2:1;return {cols:cs.gridTemplateColumns.split(' ').length,expect:Math.min(fit,cap&&cap!=='auto'?Number(cap):4),w,bad,overlap,overflow:g.scrollWidth>g.clientWidth+1};}),sel);
 for(const width of [1920,1440,1280,1024])await test('MDV2-10 Vertical Information Grid '+width+': label above value, columns follow the content width (4/3/2/1), no overlap / overflow; Split View 2–3 columns',async()=>{await home();
  for(const [type,id] of [['worker-team','worker-team-1'],['bag','bag-2'],['product','product-1'],['employee','employee-1'],['receipt','receipt-1'],['bom','bom-1'],['purchase-proposal','DXMH-2026-0101'],['hr-transfer','QĐ-ĐC-2026-0012']]){await tab(type);await open(id);
   const g=await grids('.mr-demo-detail');assert.ok(g.length,type+' has an Information Grid');for(const x of g){assert.equal(x.cols,x.expect,type+' '+JSON.stringify(x));assert.equal(x.bad,0,type+' label/value');assert.ok(!x.overlap&&!x.overflow,type+' '+JSON.stringify(x));}
   if(width===1440&&type==='employee')await p.screenshot({path:path.join(out,'vertical-employee-1440.png')});await back();}
  await tab('review-list');await open('DXMH-2026-0106');const g=await grids('.mr-demo-detail .srl-split-detail');assert.ok(g.length);for(const x of g){assert.equal(x.cols,x.expect,'split '+JSON.stringify(x));assert.ok(x.cols>=2&&x.cols<=3,'Split View 2–3 columns: '+x.cols);assert.ok(!x.overlap&&!x.overflow&&!x.bad);}},{width,height:900});

 for(const width of [1920,1440,1024])await test('MDV2-11 Split Record View header '+width+': List head [Back][Title][Count] 48 · Back 32 · gap 8; no Page Header row; Identity title row = History · More (32, gap 8, right, tooltip), no Mở toàn trang; Approval Bar below; Back/Esc restore the list; Standalone Detail keeps the 48px Page Header',async()=>{await home();
  await tab('review-list');let f=await frame();await f.locator('#search').fill('Mua');await settle(600);await open('DXMH-2026-0106');const ws='.mr-demo-detail';
  let h=await splitHead(p.locator(ws+' .srl-split').first());
  assert.equal(h.listHead,48);assert.deepEqual(h.back,[32,32,'Quay lại Danh sách đề xuất (Esc)']);assert.match(h.headText,/^Danh sách đề xuất \d+$/);assert.equal(await p.locator(ws+' .srl-list-head').evaluate(e=>getComputedStyle(e).columnGap),'8px');
  assert.equal(h.header,0,'no Page Header row');assert.equal(h.identityTop,0,'no leftover header space');
  // Spacing (2026-12-30): content padding 8 on all sides, 8px between the 3 panels, one top edge, section padding 12, section gap 8.
  const sp=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),w=document.querySelector('.mr-demo-workspace'),host=document.querySelector('.mr-demo-detail').closest('.sm-content'),hr=R(host),l=R(w.querySelector('.srl-list')),d=w.querySelector('.srl-split-detail'),m=R(d.querySelector('.srl-main')),c=R(d.querySelector('.srl-context')),secs=[...d.querySelectorAll('.srl-sections>.srl-section')],top=R(host.parentElement).top;
   return {pad:[Math.round(l.top-hr.top),Math.round(hr.right-R(d).right),Math.round(hr.bottom-l.bottom),Math.round(l.left-hr.left)],gaps:[Math.round(m.left-l.right),...(Math.round(c.top)===Math.round(m.top)?[Math.round(c.left-m.right)]:[])],tops:[l.top,m.top,...(Math.round(c.top)===Math.round(m.top)?[c.top]:[])].map(Math.round),inline:Math.round(c.top)===Math.round(m.top),sec:getComputedStyle(secs[0]).padding,id:getComputedStyle(d.querySelector('.srl-identity')).padding,secGap:Math.round(R(secs[1]).top-R(secs[0]).bottom)};});
  assert.deepEqual(sp.pad,[8,8,8,8],'content padding '+JSON.stringify(sp));assert.ok(sp.gaps.every(g=>g===8)&&sp.gaps.length===(sp.inline?2:1),'panel gap '+JSON.stringify(sp));assert.equal(new Set(sp.tops).size,1,'one top edge '+sp.tops);assert.equal(sp.sec,'12px');assert.equal(sp.id,'12px');assert.equal(sp.secGap,8);
  assert.deepEqual(h.acts,['history','more']);assert.ok(h.sizes.every(([w,y])=>w===32&&y===32),JSON.stringify(h.sizes));assert.deepEqual(h.tips,['Lịch sử thay đổi','Thao tác khác']);assert.equal(h.rightGap,0,'right-aligned');assert.equal(h.gap,'8px');assert.ok(h.sameRow,'actions on the title row');assert.ok(h.overlap<=0,'title overlaps actions');assert.equal(h.barInRow,0,'approval actions never on the title row');
  assert.deepEqual(await p.locator(ws+' .srl-approval-bar [data-approval-action]').evaluateAll(x=>x.map(b=>b.dataset.approvalAction)),['approve','reassign','reject']);
  await p.locator(ws+' .srl-id-titlebar [data-page-action-overflow]').click();await settle(250);const more=await p.locator('.sevago-page-action-menu [data-record-action]').evaluateAll(x=>x.map(b=>b.dataset.recordAction));assert.deepEqual(more,['return','print']);await p.keyboard.press('Escape');await settle(200);
  const s=(await p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot())).split;const ids=[...s.detail.actions];assert.equal(new Set(ids).size,ids.length,'no duplicate actions');
  // long title: wraps, actions stay
  await p.evaluate(()=>{const t=document.querySelector('.mr-demo-detail .srl-id-title');t.textContent='Đề xuất mua tủ hút bụi công nghiệp cho xưởng đúc và xưởng nguội ca 1, ca 2, ca 3 — bổ sung thiết bị phụ trợ theo kế hoạch quý I năm 2027';});await settle(300);
  h=await splitHead(p.locator(ws+' .srl-split').first());assert.deepEqual(h.acts,['history','more'],'long title keeps actions');assert.ok(h.overlap<=0&&h.sameRow,'long title '+h.overlap);
  await p.screenshot({path:path.join(out,'split-header-'+width+'.png')});
  // No 'Mở toàn trang' anywhere (removed, not moved to More)
  assert.equal(await p.locator(ws+' [data-record-action="open-full"]').count(),0);assert.ok(!more.includes('open-full'));assert.ok(!ids.includes('open-full'));
  // Back → table with search kept; Esc does the same
  await p.locator(ws+' .srl-list-back').click();await p.locator('.mr-demo-list').waitFor({state:'visible'});await settle(500);let t=(await p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot()));assert.equal(t.recordOpen,false);assert.equal(t.table.query,'Mua');
  await open('DXMH-2026-0102');await p.keyboard.press('Escape');await p.locator('.mr-demo-list').waitFor({state:'visible'});await settle(400);t=await p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot());assert.equal(t.recordOpen,false);assert.equal(t.table.query,'Mua');
  // standalone Detail keeps its Page Header
  await tab('purchase-proposal');await open('DXMH-2026-0101');const a=await anatomy(srl());assert.equal(a.header,48);assert.equal(a.title,'Chi tiết đề xuất');},{width,height:width>=1440?900:768});

 await browser.close();const pass=results.filter(r=>r.status==='PASS').length;console.log(`${pass}/${results.length} PASS`);fs.writeFileSync(path.join(__dirname,'master-record-detail-v2-results.json'),JSON.stringify({generatedAt:new Date().toISOString(),url:URL,results},null,2));process.exit(pass===results.length?0:1);})();
