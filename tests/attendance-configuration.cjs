/* HRM · Chấm công — 5 configuration pages (SEVAGO_HRM_05_Cau_Hinh_Cham_Cong.md):
   Loại ca (US-ST-01/02 AC + TC), Ca làm việc / Thiết lập giờ chấm công (UC-01, BRD), Ngày Lễ / Tết (7.3.16),
   Chính sách tính công (read-only owners view), Chuyên cần (sample UC01 tiers, never payroll) + shared UI flows.
   Cases that need a backend or an unapproved BA decision are reported NOT RUN, never PASS.
   node tests/attendance-configuration.cjs   (SEVAGO_TEST_URL, SEVAGO_TEST_OUT) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/attendance-configuration',results=[];fs.mkdirSync(out,{recursive:true});
const NOT_RUN={
 'ST-RBAC-SERVER':'Phân quyền server-side TIMEKEEPING_ADMIN / CB_LEAD: dự án chỉ có Mock frontend (vai trò giả lập trong Demo Controls).',
 'ST-00:00-JOB':'Job 00:00 chuyển SCHEDULED → ACTIVE chạy phía server; Mock chỉ mô phỏng khi đổi ngày Demo.',
 'D02 Dải OT thủ công':'BRD/UC tự sinh và khóa sửa tay, US-02 cho thêm dải OT: chưa chốt nên không mở editor.',
 'D06/D07 Chuyên cần tính tiền':'Bảng ca 8h mâu thuẫn mô tả (0/2/3 vs 0/3/4 lần), điều kiện bệnh/KL riêng: chưa có rule được duyệt.',
 'D08 Pro-rata 3 Bộ / thử việc / bảo vệ':'Chưa có định nghĩa công thức từ BA/HR.'};
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[];const missing=[];
async function open(page='shift-types',viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()===404)missing.push(r.url())});
 await p.goto(URL+'/#/apps/attendance/'+page);await p.waitForFunction(pg=>window.SEVAGO_ATTENDANCE_OPS_INSPECT?.(pg)?.snapshot().tab,page);await p.evaluate(()=>{SEVAGO_ATTENDANCE_OPS.reset();SEVAGO_ATTENDANCE_OPS.setToday('2026-12-22');SEVAGO_ATTENDANCE_OPS.reset();SEVAGO_ATTENDANCE_OPS.setToday('2026-12-22')});}
async function test(name,fn){try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,600));await p?.screenshot({path:path.join(out,name.replace(/[^\w-]+/g,'_')+'.png')}).catch(()=>{});}}
// Runs code against the config (C) and ops (O) Mock services; errors come back as plain data.
const C=(code,...a)=>p.evaluate(([code,a])=>{const C=SEVAGO_ATTENDANCE_CONFIG,O=SEVAGO_ATTENDANCE_OPS;try{return new Function('C','O','a','return ('+code+')')(C,O,a)}catch(e){return {error:e.message,status:e.status||null,fields:e.fields||null,existing:e.existing||null}}},[code,a]);
const page=pg=>p.evaluate(pg=>SEVAGO_ATTENDANCE_OPS_INSPECT(pg).snapshot(),pg);
const go=async pg=>{await p.evaluate(pg=>location.hash='#/apps/attendance/'+pg,pg);await p.waitForFunction(pg=>window.SEVAGO_ATTENDANCE_OPS_INSPECT?.(pg)?.snapshot().tab,pg);await p.waitForTimeout(400)};
const frame=async()=>{const h=await p.locator('.att-page:not([hidden]) .att-ops-table:not([hidden]) iframe').first().elementHandle();return h.contentFrame()};
const detail=pg=>p.locator(`[data-att-page="${pg}"] .att-ops-detail`);
const VALID={code:'LCA-TEST-01',name:'Loại ca kiểm thử',company_ids:['PN-HCM'],standard_calendar_code:'LC-SX01',effective_date:'2026-12-23'};
try{
/* ---------- Loại ca (US-ST-01 / US-ST-02) ---------- */
await test('ST-AC Danh sách một dòng mỗi mã; phiên bản chờ hiển thị kèm; EXPIRED đọc đủ, không sửa/xóa',async()=>{await open();
 const list=await C('C.listTypes()');assert.equal(list.length,new Set(list.map(r=>r.code)).size);const sx=list.find(r=>r.code==='LCA-SX-02');assert.equal(sx.version,'v2');assert.equal(sx.pending,'Chờ hiệu lực v3');
 const v1=await C('C.typeVersion("LCA-SX-02@1")');assert.equal(v1.status,'EXPIRED');assert.equal(v1.valid_to,'2026-12-14');assert.equal(v1.interval_value,15);
 assert.match((await C('C.updateType("LCA-SX-02@1",C.typeVersion("LCA-SX-02@1"))')).error,/Chỉ sửa trực tiếp/);assert.match((await C('C.removeVersion("LCA-SX-02@1")')).error,/Chỉ xóa bản Nháp/);
 assert.match((await C('C.updateType("LCA-SX-02@2",C.typeVersion("LCA-SX-02@2"))')).error,/Nâng cấp phiên bản/);});
await test('ST-01 BR-01 Mã: in hoa không dấu ≤30, duy nhất; Tên bắt buộc ≤150',async()=>{await open();
 const e=await C('(a[0]={...C.POLICY_DEFAULTS,...a[0]},[C.validateType({...a[0],code:"lca 01"},{mode:"create"}),C.validateType({...a[0],code:"LCA-VP-01"},{mode:"create"}),C.validateType({...a[0],code:"X".repeat(31)},{mode:"create"}),C.validateType({...a[0],name:""},{mode:"create"})])',VALID);
 assert.match(e[0].code,/in hoa/);assert.match(e[1].code,/đã tồn tại/);assert.match(e[2].code,/30 ký tự/);assert.match(e[3].name,/Tên loại ca/);assert.deepEqual(await C('C.validateType({...C.POLICY_DEFAULTS,...a[0]},{mode:"create"})',VALID),{});});
await test('ST-01 BR-02 Lịch công chuẩn phải bao phủ toàn bộ công ty; ALL không chọn cùng công ty lẻ',async()=>{await open();
 const e=await C('[C.validateType({...a[0],company_ids:["PN-DN"],standard_calendar_code:"LC-VP01"},{mode:"create"}),C.validateType({...a[0],company_ids:["ALL","PN-HCM"]},{mode:"create"}),C.validateType({...a[0],company_ids:["PN-HN"],standard_calendar_code:"LC-TV01"},{mode:"create"})]',VALID);
 assert.match(e[0].standard_calendar_code,/không bao phủ/);assert.match(e[1].company_ids,/Toàn tập đoàn/);assert.match(e[2].standard_calendar_code,/Đang áp dụng hoặc Chờ hiệu lực/);
 const opts=await C('C.calendarOptions(["PN-DN"]).map(o=>o.value)');assert(opts.includes('LC-BV01'));assert(!opts.includes('LC-VP01'));});
await test('ST-01 BR-03/BR-09 Block 1–1440; ngưỡng ≥0, 0 = không chặn; FIXED bắt buộc mốc giờ; hỗ trợ 24:00',async()=>{await open();
 const e=await C('[C.validateType({...a[0],interval_value:0},{mode:"create"}),C.validateType({...a[0],interval_value:1441},{mode:"create"}),C.validateType({...a[0],morning_min_value:-1},{mode:"create"}),C.validateType({...a[0],morning_to_mode:"FIXED",morning_to_time:""},{mode:"create"}),C.validateType({...a[0],afternoon_to_time:"24:00",min_day_ot_weekend:0},{mode:"create"}),C.validateType({...a[0],night_from_time:"25:00"},{mode:"create"})]',{...VALID,...await C('C.POLICY_DEFAULTS')});
 assert(e[0].interval_value);assert(e[1].interval_value);assert(e[2].morning_min_value);assert(e[3].morning_to_time);assert.deepEqual(e[4],{});assert(e[5].night_from_time);});
await test('ST-02 TC Ngày hiệu lực thuộc kỳ đã khóa sổ → chặn tạo/áp dụng',async()=>{await open();
 const r=await C('C.createType({...C.POLICY_DEFAULTS,...a[0],effective_date:"2026-11-20"})',VALID);assert.match(r.fields.effective_date,/kỳ lương đã khóa.*24\/11\/2026/);
 const d=await C('C.upgradeType("LCA-SX-01")');const r2=await C('(()=>{const v=C.typeVersion(a[0]);C.updateType(a[0],{...v,effective_date:"2026-11-10"});return C.publishType(a[0])})()',d.id);assert.match(r2.error,/kỳ lương đã khóa/);});
await test('ST-02 Nâng cấp: ACTIVE → v+1 Nháp (sao chép), tối đa 1 bản Nháp, bản cũ vẫn dùng',async()=>{await open();
 const d=await C('C.upgradeType("LCA-SX-01")');assert.equal(d.version,2);assert.equal(d.status,'DRAFT');assert.equal(d.parent_version_id,'LCA-SX-01@1');assert.equal(d.interval_value,15);
 const again=await C('C.upgradeType("LCA-SX-01")');assert.equal(again.existing,'LCA-SX-01@2');assert.match(again.error,/tối đa 1 bản Nháp/);
 assert.equal((await C('C.engineShiftType("LCA-SX-01","2026-12-22")')).version,'v1');});
await test('ST-02 TC-01 Đổi block 15→30 giữa kỳ mở: ngày trước hiệu lực dùng v1, từ ngày hiệu lực dùng v2; dòng công tính lại',async()=>{await open();
 const d=await C('C.upgradeType("LCA-SX-01")');await C('C.updateType(a[0],{...C.typeVersion(a[0]),interval_value:30,effective_date:"2026-12-01"})',d.id);const pub=await C('C.publishType(a[0])',d.id);assert.equal(pub.status,'ACTIVE');
 const v1=await C('C.typeVersion("LCA-SX-01@1")');assert.equal(v1.status,'EXPIRED');assert.equal(v1.valid_to,'2026-11-30');
 const [a,b]=await C('[C.engineShiftType("LCA-SX-01","2026-11-30"),C.engineShiftType("LCA-SX-01","2026-12-01")]');assert.deepEqual([a.version,a.late_round_minutes,b.version,b.late_round_minutes],['v1',15,'v2',30]);
 const [r1,r2]=await C('[O.row("NV006|2026-11-30"),O.row("NV006|2026-12-01")]');assert.equal(r1.shift_type_version,'v1');assert.equal(r2.shift_type_version,'v2');});
await test('ST-02 TC Áp dụng ngày tương lai → Chờ hiệu lực, v cũ đóng valid_to; tối đa 1 bản chờ; hủy bản chờ mở lại valid_to',async()=>{await open();
 const d=await C('C.upgradeType("LCA-SX-01")');await C('C.updateType(a[0],{...C.typeVersion(a[0]),effective_date:"2027-01-05"})',d.id);const pub=await C('C.publishType(a[0])',d.id);assert.equal(pub.status,'SCHEDULED');
 assert.equal((await C('C.typeVersion("LCA-SX-01@1")')).valid_to,'2027-01-04');assert.equal((await C('C.engineShiftType("LCA-SX-01","2027-01-05")')).version,'v2');
 const d4=await C('C.upgradeType("LCA-SX-02")');await C('C.updateType(a[0],{...C.typeVersion(a[0]),effective_date:"2027-02-01"})',d4.id);assert.match((await C('C.publishType(a[0])',d4.id)).error,/tối đa 1 bản Chờ hiệu lực/);
 await C('C.removeVersion("LCA-SX-02@3")');assert.equal((await C('C.typeVersion("LCA-SX-02@2")')).valid_to,null);
 const same=await C('(()=>{const v=C.typeVersion(a[0]);return C.updateType(a[0],{...v,effective_date:"2026-12-15"})})()','LCA-SX-01@2');assert.match(same.fields.effective_date,/sau ngày hiệu lực phiên bản v1|sau hôm nay/);});
await test('ST-02 BR-02 Chặn bỏ công ty đang có Ca làm việc liên kết',async()=>{await open();
 const e=await C('C.validateType({...C.typeVersion("LCA-VP-01@2"),company_ids:["PN-HN"]},{original:C.typeVersion("LCA-VP-01@2")})');assert.match(e.company_ids,/Không thể bỏ công ty Pháp nhân Hồ Chí Minh.*HC-VP/);});
await test('ST AC Tắt OT đêm → engine không tách quỹ đêm; khung đêm lấy theo phiên bản (22→06, v3 21→05)',async()=>{await open();
 const [v2,v3]=await C('[C.engineShiftType("LCA-SX-02","2027-01-24"),C.engineShiftType("LCA-SX-02","2027-01-25")]');assert.deepEqual([v2.night_from_min,v2.night_to_min],[1320,360]);assert.deepEqual([v3.night_from_min,v3.night_to_min],[1260,300]);
 const d=await C('C.upgradeType("LCA-BV-01")');await C('C.updateType(a[0],{...C.typeVersion(a[0]),night_ot_enabled:false,effective_date:"2026-12-22"})',d.id);await C('C.publishType(a[0])',d.id);assert.equal((await C('C.engineShiftType("LCA-BV-01","2026-12-22")')).ot_night,false);});
await test('ST Ngừng dùng: chặn khi còn Ca đang hoạt động / có bản chờ; kích hoạt kiểm tra lại Lịch công chuẩn',async()=>{await open();
 assert.match((await C('C.deactivateType("LCA-VP-01")')).error,/HC-VP/);assert.match((await C('C.deactivateType("LCA-SX-02")')).error,/Chờ hiệu lực/);
 assert.match((await C('C.reactivateType("LCA-OLD-01")')).error,/lịch công chuẩn/i);
 await C('C.createType({...C.POLICY_DEFAULTS,...a[0],effective_date:"2026-12-22"})',VALID);assert.equal((await C('C.deactivateType("LCA-TEST-01")')).status,'INACTIVE');assert.equal((await C('C.reactivateType("LCA-TEST-01")')).status,'ACTIVE');});
await test('ST RBAC: Tổ trưởng chỉ xem; Nhân viên / Không có quyền bị 403',async()=>{await open();
 await C('O.setRole("lead")');assert((await C('C.listTypes()')).length>0);assert.equal((await C('C.createType(a[0])',VALID)).status,403);assert.equal((await C('C.upgradeType("LCA-SX-01")')).status,403);
 await C('O.setRole("employee")');assert.equal((await C('C.listTypes()')).status,403);await C('O.setRole("none")');assert.equal((await C('C.listShifts()')).status,403);});

/* ---------- Ca làm việc (UC-01) + Thiết lập giờ chấm công ---------- */
const SHIFT={code:'CA-TEST',name:'Ca kiểm thử',shift_type_code:'LCA-SX-01',company_id:'PN-HCM',start_time:'08:00',end_time:'17:00',break_lunch_start:'12:00',break_lunch_end:'13:00',has_afternoon_break:false,is_overnight:false};
await test('UC-01 E1–E4: trùng mã, giờ hết ca ≤ vào ca (không qua đêm), nghỉ kết thúc trước bắt đầu, nghỉ chiều chồng nghỉ trưa',async()=>{await open('shifts');
 const e=await C('[C.validateShift({...a[0],code:"HC-VP"},{mode:"create"}),C.validateShift({...a[0],end_time:"07:00"},{mode:"create"}),C.validateShift({...a[0],break_lunch_end:"11:00"},{mode:"create"}),C.validateShift({...a[0],has_afternoon_break:true,break_afternoon_start:"12:30",break_afternoon_end:"14:00"},{mode:"create"})]',SHIFT);
 assert.match(e[0].code,/HC-VP đã tồn tại/);assert.match(e[1].end_time,/Ca làm việc qua đêm/);assert.equal(e[2].break_lunch_end,'Thời gian kết thúc nghỉ phải sau thời gian bắt đầu nghỉ!');assert.match(e[3].break_afternoon_start,/sau khi kết thúc nghỉ trưa/);
 assert.match((await C('C.validateShift({...a[0],shift_type_code:"LCA-OLD-01"},{mode:"create"})',SHIFT)).shift_type_code,/đang áp dụng hoặc chờ hiệu lực/);assert.match((await C('C.validateShift({...a[0],company_id:"PN-DN"},{mode:"create"})',SHIFT)).company_id,/phạm vi/);});
await test('UC-01 Tự tính thời lượng: 8h (9/1/8), nửa ngày không nghỉ (4/0/4), 3 buổi 06–20 nghỉ 90p = 12.5h, ca đêm 22:00–06:00',async()=>{await open('shifts');
 const h=await C('[C.hoursOf(C.getShift("HC-VP")),C.hoursOf(C.getShift("CA-SANG-T7")),C.hoursOf(C.getShift("CA-SX-12H")),C.hoursOf({start_time:"22:00",end_time:"06:00",is_overnight:true})]');
 assert.deepEqual([h[0].presence,h[0].breaks,h[0].actual],[9,1,8]);assert.deepEqual([h[1].presence,h[1].breaks,h[1].actual],[4,0,4]);assert.deepEqual([h[2].presence,h[2].breaks,h[2].actual],[14,1.5,12.5]);assert.equal(h[3].presence,8);
 const night=await C('C.createShift({...a[0],code:"CA-DEM-22",start_time:"22:00",end_time:"06:00",is_overnight:true,break_lunch_start:"02:00",break_lunch_end:"02:30"})',SHIFT);assert.equal(night.code,'CA-DEM-22');assert.equal((await C('C.getShift("CA-DEM-22")')).actual_work_hours,7.5);});
await test('BRD Dải chấm công tự sinh: liền mạch +1 giây, block theo Loại ca, trừ nghỉ giao nhau, ca đêm tách 00:00 và đánh dấu hôm sau',async()=>{await open('shifts');
 const r=await C('C.ranges("HC-VP","2026-12-22")');const ins=r.filter(x=>x.kind==='Vào ca');assert.deepEqual([ins[0].from,ins[0].to,ins[0].flag],['00:00:00','08:00:00',false]);assert.deepEqual([ins[1].from,ins[1].to,ins[1].penalty_hours,ins[1].work_hours],['08:00:01','08:15:00',0.25,7.75]);
 const sec=t=>t.split(':').reduce((a,b)=>a*60+Number(b),0);for(let i=1;i<ins.length;i++)assert.equal(sec(ins[i].from),sec(ins[i-1].to)+1,'IN liền mạch');
 const lunch=ins.find(x=>x.to==='13:00:00');assert.equal(lunch.penalty_hours,4,'trừ 1h nghỉ trưa');assert(r.every(x=>x.block==='15 phút'&&x.category==='Công chuẩn'));
 assert(r.filter(x=>x.flag).every(x=>x.penalty_hours>0));
 const sx=await C('C.ranges("CA-SX-12H","2026-12-22")');assert(sx.every(x=>x.block==='30 phút'));
 const bv=await C('C.ranges("BV-DEM","2026-12-22")');const split=bv.findIndex(x=>x.to==='23:59:59');assert(split>=0);assert.equal(bv[split+1].from,'00:00:00');assert.equal(bv[split+1].next_day,true);});
await test('UC-01 Xóa có điều kiện: ca đã gán / có log bị chặn; ca mới xóa được; Ngừng/Kích hoạt theo Loại ca',async()=>{await open('shifts');
 assert.match((await C('C.deleteShift("HC-VP")')).error,/không thể xóa/);await C('C.createShift(a[0])',SHIFT);assert.equal(await C('C.deleteShift("CA-TEST")'),true);
 assert.equal((await C('C.setShiftStatus("SX-CA2","INACTIVE")')).status,'INACTIVE');assert(!(await C('O.SHIFTS.map(s=>s.code)')).includes('SX-CA2'));assert.equal((await C('C.setShiftStatus("SX-CA2","ACTIVE")')).status,'ACTIVE');
 assert.match((await C('C.setShiftStatus("CA-CU-01","ACTIVE")')).error,/ngừng dùng/);});

/* ---------- Ngày Lễ / Tết (7.3.16) ---------- */
const HOL={code:'LE-TEST',name:'Lễ kiểm thử',from:'2026-12-18',to:'2026-12-18',has_duty_types:false,duty_types:[]};
await test('7.3.16 Form: Đến ngày ≥ Từ ngày, chặn trùng khoảng ngày, bật switch phải chọn Loại ca, chặn kỳ khóa sổ',async()=>{await open('holidays');
 const e=await C('[C.validateHoliday({...a[0],to:"2026-12-17"}),C.validateHoliday({...a[0],from:"2026-12-31",to:"2027-01-02"}),C.validateHoliday({...a[0],has_duty_types:true}),C.validateHoliday({...a[0],from:"2026-11-20",to:"2026-11-20"}),C.validateHoliday({...a[0],code:"LE-2027-01"})]',HOL);
 assert.match(e[0].to,/không được trước/);assert.match(e[1].from,/Trùng khoảng ngày với kỳ lễ LE-2027-01/);assert.match(e[2].duty_types,/ít nhất 1 Loại ca/);assert.match(e[3].from,/khóa sổ/);assert.match(e[4].code,/đã tồn tại/);
 assert.match((await C('C.saveHoliday({...C.holiday("H-1"),name:"x"})')).error,/khóa sổ/);assert.match((await C('C.deleteHoliday("H-1")')).error,/khóa sổ/);});
await test('7.3.16 BR: switch tắt → Nghỉ Lễ (Holiday); Loại ca bắt buộc đi làm → Trực Lễ (C_Holiday tách riêng); xóa lễ tính lại ngày thường',async()=>{await open('holidays');
 assert.equal((await C('O.row("NV001|2026-12-18")')).day_nature,'WORK_DAY');const h=await C('C.saveHoliday({...a[0],has_duty_types:true,duty_types:["LCA-BV-01"]})',HOL);
 const [off,duty]=await C('[O.row("NV001|2026-12-18"),O.row("NV010|2026-12-18")]');assert.equal(off.day_nature,'HOLIDAY_OFF');assert(off.holiday_hours>0);assert.equal(off.tc_hours,0);assert.equal(duty.day_nature,'HOLIDAY_DUTY');assert.equal(duty.holiday_hours,0);
 await C('C.deleteHoliday(a[0])',h.id);assert.equal((await C('O.row("NV001|2026-12-18")')).day_nature,'WORK_DAY');
 const multi=await C('C.saveHoliday({...a[0],code:"LE-MULTI",from:"2027-02-16",to:"2027-02-20"})',HOL);assert.equal((await C('C.listHolidays()')).find(x=>x.code==='LE-MULTI').days,5);assert(multi.id);});

/* ---------- Chính sách tính công (D01: read-only owners) ---------- */
await test('Chính sách tính công: đọc đúng phiên bản Loại ca theo ngày, không bản sao; thứ tự xử lý UC-06.1 đủ 10 bước',async()=>{await open('policies');
 const rows=await C('C.policyRows("2026-12-22")');assert.equal(rows.find(r=>r.code==='LCA-SX-02').version,'v2');assert.equal(rows.find(r=>r.code==='LCA-SX-02').interval,'30 phút');assert(!rows.some(r=>r.code==='LCA-OLD-01'));
 assert.equal((await C('C.policyRows("2027-01-25")')).find(r=>r.code==='LCA-SX-02').version,'v3');
 const pr=await C('C.priority()');assert.equal(pr.length,10);assert.match(pr[0].rule,/LOCKED/);assert.match(pr[9].owner,/Ca làm việc/);
 assert.equal(typeof (await C('typeof C.savePolicy')),'string');assert.equal(await C('typeof C.savePolicy'),'undefined');});

/* ---------- Chuyên cần (sample UC01, never payroll) ---------- */
await test('Chuyên cần 12h (mẫu UC01): 13h + 3 lần trễ → 400,000; biên 12/24/36h và 1/2/3 lần',async()=>{await open('diligence');
 const v=await C('[[13,3],[12,1],[12.01,1],[12,2],[24,2],[24.5,2],[36,3],[36.01,0],[0,4]].map(([h,l])=>C.evaluate("CC-12H",h,l).amount)');assert.deepEqual(v,[400000,900000,600000,600000,600000,400000,400000,0,0]);
 assert.match((await C('C.evaluate("CC-12H",13,3)')).reason,/13h ≤ 36h và trễ 3 ≤ 3 lần/);});
await test('Chuyên cần 8h (mẫu UC01): quy đổi 8h/ngày theo bảng ảnh 0/1/2 ngày, 0/2/3 lần',async()=>{await open('diligence');
 const v=await C('[[0,0],[0,1],[8,2],[8,3],[16,3],[16,4],[24,0]].map(([h,l])=>C.evaluate("CC-08H",h,l).amount)');assert.deepEqual(v,[800000,500000,500000,300000,300000,0,0]);});
await test('Chuyên cần không phát sinh tiền: chính sách ở trạng thái Dữ liệu mẫu, Bảng công/Tổng hợp không có cột chuyên cần',async()=>{await open('diligence');
 const l=await C('C.listDiligence()');assert(l.every(x=>x.status==='SAMPLE'&&x.status_label==='Dữ liệu mẫu'));const s=await C('O.summary("2026-12")[0]');assert(!Object.keys(s).some(k=>/dilig|chuyen|bonus|amount/i.test(k)));
 const t=await C('C.trial("CC-12H","2026-12")');assert(t.length>0);assert(t.every(r=>['NV010','NV011'].includes(r.employee_code)));});

/* ---------- UI (shared Data Page / Master Table / Master Record) ---------- */
await test('UI 6 menu cấu hình: sidebar giữ thứ tự, 5 trang mới có Page Header + bảng dùng chung, không còn "Chưa triển khai"',async()=>{await open();
 const labels=await p.evaluate(()=>[...document.querySelectorAll('.att-workspace nav a, .att-workspace nav button')].map(n=>n.textContent.trim()).filter(Boolean));const want=['Lịch công chuẩn','Loại ca','Ca làm việc','Chính sách tính công','Ngày lễ & Làm bù','Chuyên cần'];
 const idx=want.map(w=>labels.indexOf(w));assert(idx.every(i=>i>=0),JSON.stringify(labels));assert.deepEqual([...idx].sort((a,b)=>a-b),idx);
 for(const pg of ['shift-types','shifts','policies','holidays','diligence']){await go(pg);const s=await p.evaluate(pg=>{const sec=document.querySelector(`[data-att-page="${pg}"]`);return {pad:getComputedStyle(document.querySelector('.att-content')).padding,title:sec.querySelector('.sevago-page-title')?.textContent,grid:Boolean(sec.querySelector('.att-ops-table:not([hidden]) iframe')),empty:Boolean(sec.querySelector('.sm-empty'))}},pg);
  assert.equal(s.pad,'0px 8px 8px');assert(s.title,pg);assert(s.grid,pg+' table');assert(!s.empty,pg+' placeholder');}
 const f=await (async()=>{await go('shift-types');return frame()})();await f.locator('tr.record-row').first().waitFor();assert.equal(await f.locator('tr.record-row').count(),7);assert.equal(await f.locator('tr.record-row').first().evaluate(n=>n.getBoundingClientRect().height),36);});
await test('UI Loại ca: xem phiên bản ACTIVE chỉ có Nâng cấp/Ngừng dùng; Nâng cấp mở bản Nháp ở chế độ sửa; FIXED hiện mốc giờ',async()=>{await open();
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shift-types').openType('LCA-SX-01@1'));const d=detail('shift-types');await d.locator('[data-record-action=upgrade]').waitFor();
 assert.equal(await d.locator('[data-record-action=edit]').count(),0);assert.equal(await d.locator('[data-record-field="morning_to_time"]').count(),0);
 await d.locator('[data-record-action=upgrade]').click();await d.locator('[data-record-save]').waitFor();const s=await page('shift-types');assert.equal(s.mode,'edit');assert.match(await d.locator('.sevago-page-title, h1').first().innerText(),/LCA-SX-01 · .* · v2/);
 await C('C.updateType("LCA-SX-01@2",{...C.typeVersion("LCA-SX-01@2"),morning_to_mode:"FIXED",morning_to_time:"07:30"})');await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shift-types').openType('LCA-SX-01@2','edit'));await p.waitForTimeout(300);
 const dlg=p.locator('dialog[open]');if(await dlg.count())await dlg.last().locator('[data-record-confirm]').click();await d.locator('[data-record-field="morning_to_time"]').waitFor();assert.equal(await d.locator('[data-record-field="morning_to_time"]').inputValue(),'07:30');});
await test('UI Loại ca: sửa bản Nháp, Lưu khi block = 0 báo lỗi trường; Áp dụng qua hộp thoại xác nhận',async()=>{await open();
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shift-types').openType('LCA-VP-01@2','edit'));const d=detail('shift-types');await d.locator('[data-record-save]').waitFor();
 const iv=d.locator('[data-record-field="interval_value"]');await iv.fill('0');await iv.press('Tab');await d.locator('[data-record-save]').click();await p.waitForTimeout(300);assert(await d.locator('[data-field-error="interval_value"]').innerText());
 await iv.fill('20');await iv.press('Tab');await d.locator('[data-record-save]').click();await p.waitForTimeout(600);assert.equal((await C('C.typeVersion("LCA-VP-01@2")')).interval_value,20);
 await d.locator('[data-record-action=publish]').waitFor();await d.locator('[data-record-action=publish]').click();const dlg=p.locator('dialog[open]');await dlg.waitFor();assert.match(await dlg.innerText(),/Chờ hiệu lực.*25\/01\/2027/s);await dlg.locator('[data-record-confirm]').click();await p.waitForTimeout(500);
 assert.equal((await C('C.typeVersion("LCA-VP-01@2")')).status,'SCHEDULED');assert.equal((await C('C.typeVersion("LCA-VP-01@1")')).valid_to,'2027-01-24');});
await test('UI Ca làm việc: F2 mở form, Lưu trống báo lỗi bắt buộc; chi tiết có Thiết lập giờ chấm công (bảng chỉ đọc)',async()=>{await open('shifts');await p.locator('[data-att-page="shifts"] .sevago-page-title').first().click();await p.keyboard.press('F2');
 const d=detail('shifts');await d.locator('[data-record-save]').waitFor();await d.locator('[data-record-save]').click();await p.waitForTimeout(300);assert(await d.locator('[data-field-error="code"]').innerText());assert(await d.locator('[data-field-error="shift_type_code"]').innerText());
 await p.keyboard.press('Escape');await p.waitForTimeout(200);const dlg=p.locator('dialog[open]');if(await dlg.count())await dlg.last().locator('[data-record-confirm]').click();await p.waitForTimeout(300);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shifts').openShift('HC-VP'));await p.waitForTimeout(1200);assert.match(await d.innerText(),/Thiết lập giờ chấm công/);assert.equal(await d.locator('[data-line-field]').count(),0);
 const rel=d.locator('iframe');assert(await rel.count()>=1);});
await test('UI Ngày Lễ / Tết: tạo kỳ lễ qua form, bật switch mới hiện Loại ca; kỳ khóa sổ chỉ xem',async()=>{await open('holidays');await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').openHoliday(null,'create'));const d=detail('holidays');await d.locator('[data-record-save]').waitFor();
 const duty=d.locator('[data-ff-field="duty_types"], [data-record-field="duty_types"]');assert.equal(await duty.count(),0);
 await d.locator('input[data-record-field="has_duty_types"]').check();await p.waitForTimeout(300);assert(await duty.count()>0,'switch bật hiện Loại ca');await d.locator('input[data-record-field="has_duty_types"]').uncheck();await p.waitForTimeout(300);assert.equal(await duty.count(),0);
 await d.locator('[data-record-field="code"]').fill('LE-UI');await d.locator('[data-record-field="name"]').fill('Lễ giao diện');await d.locator('input[type=date][data-record-field="from"]').fill('2027-03-02');await d.locator('input[type=date][data-record-field="to"]').fill('2027-03-02');await d.locator('[data-record-field="to"]').press('Tab');
 await d.locator('[data-record-save]').click();await p.waitForTimeout(700);assert((await C('C.listHolidays()')).some(h=>h.code==='LE-UI'));assert.equal((await page('holidays')).recordOpen,false);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('holidays').openHoliday('H-1','edit'));await p.waitForTimeout(500);assert.equal((await page('holidays')).mode,'view');assert.match(await d.innerText(),/khóa sổ/);});
await test('UI Chính sách tính công: 2 tab chỉ xem, không có nút tạo; mở dòng → Loại ca chỉ xem, không có thao tác ghi',async()=>{await open('policies');assert.equal(await p.locator('[data-att-page="policies"] [data-att-action]').count(),0);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('policies').show('priority'));await p.waitForTimeout(600);const f=await frame();await f.locator('tr.record-row').first().waitFor();assert.equal(await f.locator('tr.record-row').count(),10);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('policies').openType('LCA-SX-02@2','view',{readonly:true}));const d=detail('policies');await p.waitForTimeout(800);for(const a of ['edit','upgrade','deactivate','publish','remove'])assert.equal(await d.locator(`[data-record-action=${a}]`).count(),0,a);assert.match(await d.innerText(),/Chỉnh sửa tại Loại ca/);});
await test('UI Chuyên cần: danh sách Dữ liệu mẫu, không có nút tạo; chi tiết có bảng mức và thử nghiệm không dùng tính lương',async()=>{await open('diligence');assert.equal(await p.locator('[data-att-page="diligence"] [data-att-action]').count(),0);
 await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('diligence').openDiligence('CC-12H'));const d=detail('diligence');await p.waitForTimeout(900);const t=await d.innerText();assert.match(t,/chưa duyệt, không phát sinh tiền/);assert.match(t,/không dùng tính lương/);assert.equal(await d.locator('[data-record-action=edit]').count(),0);});
await test('UI Phân quyền: Tổ trưởng chỉ xem (ẩn Thêm mới); Nhân viên thấy trạng thái 403',async()=>{await open('shifts');await C('O.setRole("lead")');await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shifts').reload());await p.waitForTimeout(400);
 assert.equal(await p.locator('[data-att-page="shifts"] [data-att-action=create]').count(),0);assert.equal((await page('shifts')).state,null);
 await C('O.setRole("employee")');await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shifts').reload());await p.waitForTimeout(400);assert.equal((await page('shifts')).state,'denied');});
await test('UI Trạng thái: Không có dữ liệu, Lỗi + Thử lại trên Loại ca',async()=>{await open();await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shift-types').setScenario('error'));await p.waitForTimeout(200);assert.equal((await page('shift-types')).state,'error');
 await p.locator('[data-att-retry]').click();await p.waitForTimeout(400);assert.equal((await page('shift-types')).state,null);await p.evaluate(()=>SEVAGO_ATTENDANCE_OPS_INSPECT('shift-types').setScenario('empty'));await p.waitForTimeout(400);const f=await frame();assert.equal(await f.locator('tr.record-row').count(),0);});
for(const [w,h] of [[1280,720],[1024,600]])await test(`Responsive ${w}×${h}: 5 trang cấu hình không cuộn ngang, nút header trong khung`,async()=>{await open('shift-types',{width:w,height:h});for(const pg of ['shift-types','shifts','policies','holidays','diligence']){await go(pg);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),pg+' page overflow');const over=await p.evaluate(pg=>[...document.querySelectorAll(`[data-att-page="${pg}"] .sevago-page-header button`)].filter(b=>b.offsetWidth&&b.getBoundingClientRect().right>innerWidth+1).length,pg);assert.equal(over,0,pg+' header overflow');}});
for(const [tc,why] of Object.entries(NOT_RUN)){results.push({name:tc,status:'NOT_RUN',detail:why});console.log('NOT RUN',tc,why);}
}finally{if(missing.length)console.log('404 resources:',[...new Set(missing)].join(', '));fs.writeFileSync(path.join(__dirname,'attendance-configuration-results.json'),JSON.stringify({at:new Date().toISOString(),url:URL,results},null,1));await browser.close();const pass=results.filter(r=>r.status==='PASS').length,fail=results.filter(r=>r.status==='FAIL').length;console.log(`${pass} PASS / ${fail} FAIL / ${results.length-pass-fail} NOT RUN`);process.exit(fail?1:0);}
})();
