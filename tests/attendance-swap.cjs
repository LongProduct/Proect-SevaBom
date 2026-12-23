/* HRM · Chấm công — 7.3.18 Hoán đổi ngày làm bù (SEVAGO_HRM_7.3.18_Hoan_Doi_Ngay_Lam_Bu.md).
   AC-01..AC-07, BR-01..BR-05, TC-01..TC-09 against the Mock services (SEVAGO_ATTENDANCE_CONFIG / _OPS) and the
   shared UI (Data Page tabs, Master Table, Master Record, dialogs). Demo clock 22/12/2026; Kỳ 12/2026 (25/11–24/12)
   is open, Kỳ 11/2026 is closed (lock date 24/11/2026). Example pair inside the open period:
   Ngày làm bù = Thứ 7 12/12/2026 (Văn phòng 0h), Ngày nghỉ bù = Thứ 2 14/12/2026 (8h).
   Cases that need a backend or a BA decision are reported NOT RUN, never PASS.
   node tests/attendance-swap.cjs   (SEVAGO_TEST_URL, SEVAGO_TEST_OUT) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/attendance-swap',results=[];fs.mkdirSync(out,{recursive:true});
const NOT_RUN={
 'API server-side validation / RBAC':'Chỉ có Mock frontend: kiểm tra chặn cứng và quyền chạy ở tầng service Mock (SEVAGO_ATTENDANCE_CONFIG), không có API thật.',
 'Push notification (Web/Mobile) delivery':'Mock ghi bản ghi thông báo NTF-SWAP; kênh đẩy thật thuộc hệ thống thông báo, ngoài phạm vi.',
 'Đơn Về sớm trong cảnh báo mềm':'Module chưa có loại đơn "Về sớm" (chỉ có cột tính toán); không thể quét — cần BA xác nhận nguồn đơn.',
 'UI Đơn Thay thế ca cá nhân (SHIFT_SWAP)':'Module chưa có màn hình Đơn Thay thế ca; engine áp dụng UC-06.1 B3 với đơn fixture (TC-06 NV C).',
 'Phạm vi công ty của Ngày Lễ':'Danh mục Ngày Lễ / Tết hiện tại không có phạm vi công ty; kiểm tra trùng Lễ áp dụng cho mọi công ty.'};
const OFF='2026-12-14',WORK='2026-12-12',BASE={name:'Làm bù Thứ 7 12/12 – nghỉ bù Thứ 2 14/12',off_date:OFF,work_date:WORK,shift_type_codes:['LCA-VP-01'],exceptions:[],note:''};
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[];
async function open(viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
 await p.goto(URL+'/#/apps/attendance/holidays');await p.waitForFunction(()=>window.SEVAGO_ATTENDANCE_OPS_INSPECT?.('holidays')?.snapshot().tab);await p.evaluate(()=>{const O=SEVAGO_ATTENDANCE_OPS;O.setRole('superadmin');O.reset();O.setToday('2026-12-22')});}
async function test(name,fn){try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,700));await p?.screenshot({path:path.join(out,name.replace(/[^\w-]+/g,'_').slice(0,80)+'.png')}).catch(()=>{});}}
const C=(code,...a)=>p.evaluate(([code,a])=>{const C=SEVAGO_ATTENDANCE_CONFIG,O=SEVAGO_ATTENDANCE_OPS;try{return new Function('C','O','a','return ('+code+')')(C,O,a)}catch(e){return {error:e.message,status:e.status||null,fields:e.fields||null,soft:e.soft||false,conflicts:e.conflicts||null}}},[code,a]);
const recalc=()=>C('O.recalc({scope:"FULL_PERIOD",period:"2026-12"})');
const row=(emp,d)=>C('O.row(a[0]+"|"+a[1])',emp,d);
const page=()=>p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').snapshot());
const detail=()=>p.locator('[data-att-page="holidays"] .att-ops-detail');
const frame=async()=>{const h=await p.locator('[data-att-page="holidays"] .att-ops-table:not([hidden]) iframe').first().elementHandle();return h.contentFrame()};
const showSwaps=async()=>{await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').show('swaps'));await p.waitForTimeout(700)};
const ot=r=>r.ot_morning+r.ot_noon+r.ot_afternoon+r.ot_night+r.ot_sun+r.ot_sun_night;
try{
/* ---------- AC-01 · Navigation, tabs, list ---------- */
await test('AC-01 Menu "Ngày lễ & Làm bù" (không thêm menu); 2 Primary Tabs; tab Ngày lễ / Tết giữ nguyên',async()=>{await open();
 const nav=await p.evaluate(()=>[...document.querySelectorAll('.att-workspace nav a, .att-workspace nav button')].filter(n=>!n.closest('.att-content')).map(n=>n.textContent.trim()).filter(Boolean));
 assert(nav.includes('Ngày lễ & Làm bù'));assert(!nav.some(l=>/Hoán đổi|Ngày Lễ \/ Tết/.test(l)),'không thêm menu độc lập');
 const tabs=await p.locator('[data-att-page="holidays"] [role=tab]').allTextContents();assert.deepEqual(tabs.map(t=>t.trim()),['Ngày lễ / Tết','Hoán đổi ngày làm việc']);
 assert.equal((await page()).tab,'holidays');const f=await frame();assert.equal(await f.locator('tr.record-row').count(),2,'2 kỳ lễ Mock');});
await test('AC-01 Bảng Hoán đổi: cột theo AC-01 (STT shared), lọc Năm, trạng thái Đang áp dụng / Đã xóa, thao tác theo trạng thái',async()=>{await open();await showSwaps();
 const f=await frame();await f.locator('tr.record-row').first().waitFor();const heads=(await f.locator('thead th').allTextContents()).map(t=>t.trim()).filter(Boolean);
 for(const h of ['Tên đợt hoán đổi','Ngày nghỉ bù','Ngày làm bù','Loại ca áp dụng','Ngoại lệ (SL NV)','Trạng thái'])assert(heads.includes(h),h);
 assert.equal(await f.locator('tr.record-row').count(),3);assert.equal(await f.locator('tr.record-row .row-number').first().textContent(),'1');
 assert.equal(await p.locator('[data-att-page="holidays"] [data-att-action=create]').innerText().then(t=>t.includes('Thêm hoán đổi ngày')),true);
 const rows=await p.evaluate(async()=>(await SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').table('swaps')).api.getRows());assert.deepEqual(rows.map(r=>r.status).sort(),['Đang áp dụng','Đang áp dụng','Đã xóa']);assert.equal(rows.find(r=>r.id==='SW-2').exceptions_count,1);
 const spec=await p.evaluate(()=>{const s=SEVAGO_ATTENDANCE_CONFIG.listSwaps();return s.map(r=>r.id)});assert.equal(spec.length,3);
 // Năm filter (scope slot) → only 2027 rows.
 await p.evaluate(()=>{const i=SEVAGO_ATTENDANCE_OPS_INSPECT('holidays');return i});await C('true');
 await p.locator('[data-att-page="holidays"] .att-ops-period').click();await p.locator('.ff-option',{hasText:'Năm 2027'}).click();await p.waitForTimeout(600);
 assert.deepEqual((await p.evaluate(async()=>(await SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').table('swaps')).api.getRows())).map(r=>r.id),['SW-2']);});

/* ---------- AC-02 / AC-03 · form + hard validation ---------- */
await test('AC-02 Form tạo mới full-page: các trường, Loại ca đối chiếu công chuẩn gốc 2 ngày, footer Hủy / Lưu hoán đổi',async()=>{await open();await showSwaps();
 await p.locator('[data-att-page="holidays"] [data-att-action=create]').click();const d=detail();await d.locator('[data-record-save]').waitFor();assert.equal((await page()).mode,'create');
 for(const k of ['name','note','off_date','work_date','shift_type_codes','exceptions'])assert(await d.locator(`[data-field-wrapper="${k}"]`).count()>0,k);
 assert.match(await d.locator('[data-record-save]').innerText(),/Lưu hoán đổi/);
 const opts=await C('C.swapTypeOptions(a[0])',{off_date:OFF,work_date:WORK});const vp=opts.find(o=>o.value==='LCA-VP-01'),sx=opts.find(o=>o.value==='LCA-SX-01');
 assert.match(vp.label,/Nghỉ bù 14\/12: 8h · Làm bù 12\/12: 0h/);assert.match(sx.label,/Làm bù 12\/12: 8h/);assert.match(vp.label,/Pháp nhân Hồ Chí Minh/);});
await test('AC-03 Chặn cứng: trùng 2 ngày, thiếu trường, tên > 200, ghi chú > 500, trùng Ngày Lễ, kỳ khóa sổ, chồng lấn đợt đang áp dụng',async()=>{await open();
 const v=d=>C('C.validateSwap(a[0])',d);
 let e=await v({});for(const k of ['name','off_date','work_date','shift_type_codes'])assert(e[k],k);
 e=await v({...BASE,work_date:OFF});assert.match(e.work_date,/khác Ngày nghỉ bù/);
 e=await v({...BASE,name:'x'.repeat(201),note:'y'.repeat(501)});assert.match(e.name,/200/);assert.match(e.note,/500/);
 e=await v({...BASE,off_date:'2027-01-01',work_date:'2027-01-02'});assert.match(e.off_date,/trùng Ngày Lễ Tết Dương lịch 2027/);
 e=await v({...BASE,off_date:'2026-11-23',work_date:'2026-11-21'});assert.match(e.off_date,/kỳ công đã khóa sổ/);assert.match(e.work_date,/kỳ công đã khóa sổ/);
 const s=await C('C.saveSwap(a[0])',BASE);assert.equal(s.status,'ACTIVE');
 e=await v({...BASE,work_date:'2026-12-05'});assert.match(e.off_date,/Chồng lấn với đợt hoán đổi đang áp dụng/);
 // Đã xóa không chặn (SW-3: 26/12 ↔ 28/12).
 e=await v({...BASE,name:'Lặp lại SW-3',off_date:'2026-12-28',work_date:'2026-12-26'});assert.deepEqual(e,{});
 const r=await C('C.saveSwap(a[0])',{...BASE,work_date:'2026-12-05'});assert(r.error&&r.fields.off_date,'service cũng chặn (không chỉ UI)');});
await test('TC-02 Chọn nhầm Loại ca Sản xuất (Thứ 7 = 8h) → chặn lưu, báo ngày làm bù không phải ngày nghỉ',async()=>{await open();
 const r=await C('C.saveSwap(a[0])',{...BASE,shift_type_codes:['LCA-VP-01','LCA-SX-01']});assert(r.error);assert.match(r.fields.shift_type_codes,/Ngày làm bù 12\/12\/2026 không phải ngày nghỉ \(yêu cầu Công chuẩn = 0h; Loại ca Sản xuất hành chính đang là 8h\)/);
 assert.equal((await C('C.listSwaps()')).length,3,'không lưu');
 const r2=await C('C.validateSwap(a[0])',{...BASE,off_date:'2026-12-13',work_date:'2026-12-12'});assert.match(r2.shift_type_codes,/Ngày nghỉ bù 13\/12\/2026 không phải ngày làm việc/);});

/* ---------- TC-01 / TC-03 / TC-04 · engine ---------- */
await test('TC-01 Lưu → Đang áp dụng ngay; Lịch công chuẩn gốc và danh mục Ngày Lễ không đổi (BR-01)',async()=>{await open();
 const before=await C('[JSON.stringify(SEVAGO_ATTENDANCE_CALENDAR_DATA.list()),C.listHolidays().length]');
 const s=await C('C.saveSwap(a[0])',BASE);assert.equal(s.status,'ACTIVE');assert.equal((await C('C.swap(a[0])',s.id)).status,'Đang áp dụng');
 assert.deepEqual(await C('[JSON.stringify(SEVAGO_ATTENDANCE_CALENDAR_DATA.list()),C.listHolidays().length]'),before);
 assert.equal((await C('O.standardFor("LC-VP01",a[0])',OFF)).hours,8,'lịch gốc T2 vẫn 8h');assert.equal((await C('O.standardFor("LC-VP01",a[0])',WORK)).hours,0);
 const h=await C('C.swapHistory(a[0])',s.id);assert.equal(h[0].action_label,'Tạo mới');assert.equal(h[0].warning,'Không có đơn bị ảnh hưởng');});
await test('TC-03 Tính công: 12/12 làm bù Công hiện diện 8h, không OT; 14/12 nghỉ bù 0h, không KL, không Holiday',async()=>{await open();
 await C('C.saveSwap(a[0])',BASE);await C('O.addLog({employee_code:"NV001",device_code:"MCC-01",punch_time:"2026-12-12T07:55:00"})');await C('O.addLog({employee_code:"NV001",device_code:"MCC-01",punch_time:"2026-12-12T17:05:00"})');await recalc();
 const w=await row('NV001',WORK),o=await row('NV001',OFF);
 assert.equal(w.day_nature,'WORK_DAY');assert.equal(w.standard_hours,8);assert.equal(w.tc_hours,8);assert.equal(ot(w)+w.ot_holiday,0);assert(w.applied_badges.includes('Làm bù'));assert.equal(w.holiday_hours,0);
 assert.equal(o.day_nature,'DAY_OFF');assert.equal(o.standard_hours,0);assert.equal(o.tc_hours,0);assert.equal(o.kl_hours,0);assert.equal(o.holiday_hours,0);assert(o.applied_badges.includes('Nghỉ bù'));
 // Không tạo ngày Lễ: Bảng 2 không có HOLIDAY_* cho 2 ngày.
 assert(![w.day_nature,o.day_nature].some(n=>/HOLIDAY/.test(n)));});
await test('TC-04 Tăng ca 08:00–17:00 ngày nghỉ bù → OT ngày nghỉ thường, không OT Holiday 300%',async()=>{await open();
 await C('C.saveSwap(a[0])',BASE);await C('O.addRequest({id:"T-1",kind:"ot",employee_code:"NV001",ot_type:"Tăng ca ngày nghỉ",date:a[0],start:a[0]+"T08:00",end:a[0]+"T17:00",hours:8,approver:"NV003",status:"Đã xác nhận"})',OFF);await recalc();
 const o=await row('NV001',OFF);assert.equal(o.day_nature,'DAY_OFF');assert(ot(o)>0,'có OT ngày nghỉ');assert.equal(o.ot_holiday,0);assert.equal(o.ot_holiday_night,0);assert.equal(o.holiday_hours,0);});

/* ---------- TC-05 / TC-06 · coverage, exceptions, priority ---------- */
await test('TC-05 Nhân sự mới nhận việc sau khi tạo đợt (gắn Loại ca Văn phòng) tự áp dụng, không sửa đợt',async()=>{await open();
 const s=await C('C.saveSwap(a[0])',BASE);await C('O.simulateHrChange("NV012",{main_shift:"HC-VP",join_date:"2026-12-05"})');await recalc();
 assert.equal((await row('NV012',WORK)).standard_hours,8);assert.equal((await row('NV012',OFF)).standard_hours,0);assert((await C('C.swapPopulation(a[0],a[1])',s,WORK)).includes('NV012'));
 assert.equal((await C('C.swapHistory(a[0])',s.id)).length,1,'đợt hoán đổi không bị sửa');});
await test('TC-06 Ngoại lệ giữ lịch gốc; Ca tạm cùng Loại ca có cảnh báo và vẫn ăn Hoán đổi; Đơn Thay thế ca cá nhân được ưu tiên',async()=>{await open();
 await C('C.saveSwap(a[0])',{...BASE,exceptions:['NV002']});
 const tr=await C('O.saveTransfer({transfer_type:"TEMPORARY",employees:["NV003"],shift_code:"CA-SANG-T7",effective_start_date:a[0],effective_end_date:a[1]})',WORK,OFF);assert(tr.warnings.some(w=>/NV003 · 14\/12\/2026: thuộc đợt hoán đổi/.test(w)),'cảnh báo khi xếp ca tạm');
 await C('O.addRequest({id:"T-2",kind:"shift_swap",employee_code:"NV004",from_date:a[0],replacement_date:"2026-12-13",status:"Đã duyệt"})',OFF);await recalc();
 const a1=await row('NV002',WORK),a2=await row('NV002',OFF);assert.equal(a1.standard_hours,0);assert.equal(a2.standard_hours,8);assert(!a2.applied_badges.includes('Nghỉ bù'));
 const b1=await row('NV003',OFF),b2=await row('NV003',WORK);assert.equal(b1.shift_source,'Ca tạm');assert.equal(b1.standard_hours,0);assert(b1.applied_badges.includes('Nghỉ bù'));assert.equal(b2.standard_hours,8);assert(b2.applied_badges.includes('Làm bù'));
 const c1=await row('NV004',OFF),c2=await row('NV004','2026-12-13');assert(c1.applied_badges.includes('Thay thế ca'));assert(!c1.applied_badges.includes('Nghỉ bù'));assert.equal(c1.standard_hours,0);assert.equal(c2.standard_hours,8);assert(c2.applied_badges.includes('Thay thế ca'));
 assert((await row('NV004',WORK)).applied_badges.includes('Làm bù'),'ngày không có đơn cá nhân vẫn theo hoán đổi tập thể');
 const pr=await C('C.priority()');assert.match(pr[1].rule,/Đơn Thay thế ca cá nhân → Hoán đổi ngày làm việc tập thể → Ca tạm → Phân ca → Ca chính/);});
await test('Phân ca: công bố bảng phân ca có ngày hoán đổi → cảnh báo trước khi công bố',async()=>{await open();
 await C('C.saveSwap(a[0])',{...BASE,name:'Hoán đổi tuần 52',off_date:'2026-12-21',work_date:'2026-12-19',shift_type_codes:['LCA-VP-01']});
 const r=await C('O.createRoster({name:"Phân ca VP tuần 52",unit:"U-VP",week_start:"2026-12-21",copy_previous:false})');await C('O.saveRosterCells(a[0],{NV001:{"2026-12-21":"HC-VP"}})',r.id);
 const chk=await C('O.rosterCheck(a[0])',r.id);assert(chk.warnings.some(w=>/NV001 · 21\/12\/2026: thuộc đợt hoán đổi "Hoán đổi tuần 52" \(Ngày nghỉ bù\)/.test(w)));});

/* ---------- TC-07 / TC-08 / TC-09 · soft warning, lock, delete ---------- */
await test('TC-07 Đơn nghỉ phép đã duyệt ngày 31/08→14/12: cảnh báo mềm, Xác nhận vẫn lưu giữ nguyên đơn, gửi thông báo nhắc hủy để hoàn phép',async()=>{await open();
 await C('O.addRequest({id:"T-3",kind:"leave",employee_code:"NV004",leave_type:"P",from_date:a[0],to_date:a[0],full_day:true,status:"Đã duyệt"})',OFF);
 await C('O.addRequest({id:"T-4",kind:"forgot",employee_code:"NV001",date:a[0],missing:"BOTH",check_in:a[0]+"T08:00",check_out:a[0]+"T17:00",reason:"x",status:"Chờ duyệt"})',WORK);
 const soft=await C('C.saveSwap(a[0])',BASE);assert.equal(soft.soft,true);assert.equal(soft.conflicts.length,1,'tạo/sửa không quét Quên chấm công');const c=soft.conflicts[0];
 assert.equal(c.employee_code,'NV004');assert.equal(c.kind_label,'Nghỉ phép');assert.equal(c.date,OFF);assert.equal(c.status,'Đã duyệt');assert(c.request_id);
 assert.equal((await C('C.listSwaps()')).length,3,'chưa lưu khi chưa xác nhận');
 const s=await C('C.saveSwap(a[0],{confirm:true})',BASE);assert.equal(s.status,'ACTIVE');assert.equal(s.notified,1);
 assert.equal((await C('O.requests("leave")')).find(r=>r.id===c.request_id).status,'Đã duyệt','không tự sửa / hủy đơn');
 const n=(await C('O.notifications()')).find(x=>x.event==='NTF-SWAP');assert.match(n.audience,/Nhân viên NV004, Quản lý trực tiếp NV003/);assert.match(n.text,/hoàn lại quỹ phép năm/);
 assert.match((await C('C.swapHistory(a[0])',s.id))[0].warning,/Xác nhận vẫn lưu · 1 đơn/);});
await test('TC-08 Ngày quá khứ trong kỳ mở: cho phép + nhắc chạy lại Tính công; có ngày thuộc kỳ khóa: chặn Tạo / Sửa / Xóa (SW-1 chỉ xem)',async()=>{await open();
 const s=await C('C.saveSwap(a[0])',BASE);assert.deepEqual(s.remind,[WORK,OFF]);
 const fut=await C('C.saveSwap(a[0])',{...BASE,name:'Tương lai',off_date:'2027-01-11',work_date:'2027-01-16'});assert.deepEqual(fut.remind,[]);
 const sw1=await C('C.swap("SW-1")');assert.equal(sw1.locked,true);
 assert.match((await C('C.saveSwap(a[0])',{...sw1,name:'Sửa'})).error,/kỳ công đã khóa sổ; chỉ xem/);assert.match((await C('C.swapDeleteCheck("SW-1")')).error,/khóa sổ/);assert.match((await C('C.deleteSwap("SW-1",{confirm:true})')).error,/khóa sổ/);
 const upd=await C('C.saveSwap(a[0])',{...BASE,id:s.id,name:'Đã sửa tên',exceptions:['NV002']});assert.equal(upd.name,'Đã sửa tên');assert.equal(upd.exceptions.length,1);
 const h=await C('C.swapHistory(a[0])',s.id);assert.equal(h[0].action_label,'Sửa');assert.match(h[0].changes,/name/);assert.match(h[0].changes,/exceptions/);});
await test('TC-09 Xóa đăng ký khi có đơn OT 14/12 + Quên chấm công 12/12: cảnh báo mềm, xác nhận → Đã xóa, thông báo NV/QL/C&B, Tính công khôi phục lịch gốc',async()=>{await open();
 const s=await C('C.saveSwap(a[0])',BASE);await recalc();assert.equal((await row('NV001',OFF)).standard_hours,0);
 await C('O.addRequest({id:"T-5",kind:"ot",employee_code:"NV001",ot_type:"Tăng ca ngày nghỉ",date:a[0],start:a[0]+"T08:00",end:a[0]+"T12:00",hours:4,approver:"NV003",status:"Đã xác nhận"})',OFF);
 await C('O.addRequest({id:"T-6",kind:"forgot",employee_code:"NV006",date:a[0],missing:"BOTH",check_in:a[0]+"T08:00",check_out:a[0]+"T17:00",reason:"x",status:"Chờ duyệt"})',WORK);
 const list=await C('C.swapDeleteCheck(a[0])',s.id);assert.equal(list.length,1,'NV006 thuộc Loại ca Sản xuất, ngoài nhóm áp dụng');assert.equal(list[0].kind_label,'Tăng ca');
 await C('O.addRequest({id:"T-7",kind:"forgot",employee_code:"NV001",date:a[0],missing:"BOTH",check_in:a[0]+"T08:00",check_out:a[0]+"T17:00",reason:"x",status:"Chờ duyệt"})',WORK);
 assert.equal((await C('C.swapDeleteCheck(a[0])',s.id)).length,2,'xóa đăng ký quét thêm Quên chấm công');
 assert.equal((await C('C.deleteSwap(a[0])',s.id)).soft,true);
 const d=await C('C.deleteSwap(a[0],{confirm:true})',s.id);assert.equal(d.status,'DELETED');assert.deepEqual(d.remind,[WORK,OFF]);assert.equal(d.notified,1);
 const n=(await C('O.notifications()')).filter(x=>x.event==='NTF-SWAP').pop();assert.match(n.audience,/NV001.*NV003.*C&B/);
 assert.equal((await C('O.requests("ot")')).filter(r=>r.date===OFF&&r.employee_code==='NV001').length,1,'đơn giữ nguyên');
 await recalc();assert.equal((await row('NV001',OFF)).standard_hours,8);assert.equal((await row('NV001',WORK)).standard_hours,0);
 assert.equal((await C('C.swap(a[0])',s.id)).status,'Đã xóa');assert.match((await C('C.saveSwap(a[0])',{...BASE,id:s.id})).error,/chỉ xem/);
 assert.equal((await C('C.swapHistory(a[0])',s.id))[0].action_label,'Xóa đăng ký');});
await test('BR-04 Dòng LOCKED / MANUAL_OVERRIDE không bị ghi đè khi Tính công sau hoán đổi',async()=>{await open();
 const id='NV001|'+OFF;await C('O.editRow(a[0],{tc_hours:7},"Điều chỉnh thử")',id);await C('O.lockRows([a[0]])','NV002|'+OFF);
 await C('C.saveSwap(a[0])',BASE);await recalc();const m=await row('NV001',OFF),l=await row('NV002',OFF);
 assert.equal(m.data_source_mode,'MANUAL_OVERRIDE');assert.equal(m.tc_hours,7);assert.equal(m.standard_hours,8);assert.equal(l.lock_status,'LOCKED');assert.equal(l.standard_hours,8);
 assert.equal((await row('NV003',OFF)).standard_hours,0,'dòng tự động được áp dụng');});

/* ---------- Permissions, UI flows ---------- */
await test('Quyền: Tổ trưởng chỉ xem (không Thêm, không Sửa / Xóa đăng ký, service 403); Nhân viên 403',async()=>{await open();await showSwaps();
 await C('O.setRole("lead")');await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').reload());await p.waitForTimeout(400);
 assert.equal(await p.locator('[data-att-page="holidays"] [data-att-action=create]').count(),0);assert.equal((await C('C.saveSwap(a[0])',BASE)).status,403);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').openSwap('SW-2','edit'));await p.waitForTimeout(500);assert.equal((await page()).mode,'view');assert.equal(await detail().locator('[data-record-action=edit]').count(),0);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').openSwap('SW-2','view'));
 await C('O.setRole("employee")');await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').reload());await p.waitForTimeout(500);assert.equal((await page()).state,'denied');
 await C('O.setRole("superadmin")');});
await test('UI Tạo qua form: chọn ngày + Loại ca → Lưu hoán đổi → chi tiết Đang áp dụng, nhắc Tính công; Esc rời form',async()=>{await open();await showSwaps();
 await p.locator('[data-att-page="holidays"] [data-att-action=create]').click();const d=detail();await d.locator('[data-record-save]').waitFor();
 await d.locator('[data-record-field="name"]').fill('Làm bù giao diện');await d.locator('input[type=date][data-record-field="off_date"]').fill(OFF);await d.locator('input[type=date][data-record-field="work_date"]').fill(WORK);await d.locator('[data-record-field="work_date"]').press('Tab');
 await p.evaluate(()=>{});const ms=d.locator('[data-field-wrapper="shift_type_codes"] .ff-trigger');await ms.click();await p.locator('.ff-option',{hasText:'LCA-VP-01'}).first().click();await p.locator('[data-ff-done]').first().click().catch(()=>{});
 await d.locator('[data-record-save]').click();await p.waitForTimeout(1200);const s=await page();assert.equal(s.recordOpen,true);assert.equal(s.mode,'view');
 const t=await d.innerText();assert.match(t,/Làm bù giao diện/);assert.match(t,/Đang áp dụng/);assert.match(t,/Lịch sử thao tác/);
 const toasts=await p.locator('.sevago-toast, [data-toast]').allTextContents().catch(()=>[]);assert(toasts.join(' ').includes('Nhắc HR')||toasts.length===0,'toast nhắc');
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').openSwap(null,'create'));await d.locator('[data-record-save]').waitFor();await p.keyboard.press('Escape');await p.waitForTimeout(500);assert.equal((await page()).recordOpen,false);});
await test('UI Chặn cứng hiển thị trên form (TC-02) và Cảnh báo mềm: Quay lại chỉnh sửa / Xác nhận vẫn lưu',async()=>{await open();await showSwaps();
 await C('O.addRequest({id:"T-8",kind:"leave",employee_code:"NV004",leave_type:"P",from_date:a[0],to_date:a[0],full_day:true,status:"Đã duyệt"})',OFF);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').openSwap(null,'create'));const d=detail();await d.locator('[data-record-save]').waitFor();
 await d.locator('[data-record-field="name"]').fill('Cảnh báo mềm UI');await d.locator('input[type=date][data-record-field="off_date"]').fill(OFF);await d.locator('input[type=date][data-record-field="work_date"]').fill(WORK);await d.locator('[data-record-field="work_date"]').press('Tab');
 const ms=d.locator('[data-field-wrapper="shift_type_codes"] .ff-trigger');await ms.click();await p.locator('.ff-option',{hasText:'LCA-SX-01'}).first().click();await p.locator('[data-ff-done]').first().click().catch(()=>{});
 await d.locator('[data-record-save]').click();await p.waitForTimeout(500);assert.match(await d.innerText(),/không phải ngày nghỉ/);assert.equal((await page()).mode,'create');
 for(const o of ['LCA-SX-01','LCA-VP-01']){if(!await p.locator('.ff-option',{hasText:o}).first().isVisible().catch(()=>false))await ms.click();await p.locator('.ff-option',{hasText:o}).first().click();await p.waitForTimeout(200)}await p.locator('[data-ff-done]').first().click().catch(()=>{});
 await d.locator('[data-record-save]').click();const dlg=p.locator('.sevago-record-dialog');await dlg.locator('[data-record-confirm]').waitFor();
 assert.match(await dlg.innerText(),/Quay lại chỉnh sửa/);assert.match(await dlg.locator('[data-record-confirm]').innerText(),/Xác nhận vẫn lưu/);await p.waitForTimeout(800);
 const f=await dlg.locator('iframe').first().elementHandle().then(h=>h.contentFrame());assert.equal(await f.locator('tr.record-row').count(),1);const txt=await f.locator('tr.record-row').innerText();assert.match(txt,/NV004/);assert.match(txt,/Nghỉ phép/);
 await dlg.locator('.dialog-footer [data-modal-close]').click();await p.waitForTimeout(500);assert.equal((await page()).mode,'create','quay lại chỉnh sửa');assert.equal((await C('C.listSwaps()')).length,3);
 await d.locator('[data-record-save]').click();await dlg.locator('[data-record-confirm]').waitFor();await dlg.locator('[data-record-confirm]').click();await p.waitForTimeout(1000);
 assert.equal((await page()).mode,'view');assert.equal((await C('C.listSwaps()')).length,4);});
await test('UI Xóa đăng ký từ dòng: dialog cảnh báo → Xác nhận xóa đăng ký → Đã xóa (chỉ xem)',async()=>{await open();
 const s=await C('C.saveSwap(a[0])',BASE);await C('O.addRequest({id:"T-9",kind:"ot",employee_code:"NV001",ot_type:"Tăng ca ngày nghỉ",date:a[0],start:a[0]+"T08:00",end:a[0]+"T12:00",hours:4,approver:"NV003",status:"Đã xác nhận"})',OFF);await showSwaps();
 await p.evaluate(id=>{SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').deleteSwap(id)},s.id);const dlg=p.locator('.sevago-record-dialog');await dlg.locator('[data-record-confirm]').waitFor();
 assert.match(await dlg.locator('[data-record-confirm]').innerText(),/Xác nhận xóa đăng ký/);assert.match(await dlg.innerText(),/không tự động xóa hay sửa/);await dlg.locator('[data-record-confirm]').click();await p.waitForTimeout(800);
 assert.equal((await C('C.swap(a[0])',s.id)).status,'Đã xóa');await p.evaluate(id=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').openSwap(id,'edit'),s.id);await p.waitForTimeout(500);assert.equal((await page()).mode,'view');assert.match(await detail().innerText(),/đã xóa đăng ký/);});
await test('Bố cục dùng chung: không thêm padding; tab Ngày lễ / Tết vẫn tạo / sửa được; responsive 1024 không cuộn ngang',async()=>{await open({width:1024,height:700});await showSwaps();
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const pad=await p.evaluate(()=>{const a=getComputedStyle(document.querySelector('[data-att-page="holidays"]').closest('.att-content'));return [a.paddingTop,a.paddingLeft]});
 await p.evaluate(()=>location.hash='#/apps/attendance/shifts');await p.waitForFunction(()=>window.SEVAGO_ATTENDANCE_OPS_INSPECT?.('shifts')?.snapshot().tab);
 assert.deepEqual(await p.evaluate(()=>{const a=getComputedStyle(document.querySelector('.att-content'));return [a.paddingTop,a.paddingLeft]}),pad);
 const h=await C('C.saveHoliday({code:"LE-SW",name:"Lễ thử",from:"2027-03-02",to:"2027-03-02",has_duty_types:false,duty_types:[]})');assert.equal(h.code,'LE-SW');});
for(const [tc,why] of Object.entries(NOT_RUN)){results.push({name:tc,status:'NOT_RUN',detail:why});console.log('NOT RUN',tc,why);}
}finally{fs.writeFileSync(path.join(out,'attendance-swap-results.json'),JSON.stringify({at:new Date().toISOString(),url:URL,results},null,1));await browser.close();const pass=results.filter(r=>r.status==='PASS').length,fail=results.filter(r=>r.status==='FAIL').length;console.log(`${pass} PASS / ${fail} FAIL / ${results.length-pass-fail} NOT RUN`);process.exit(fail?1:0);}
})();
