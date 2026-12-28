/* Master Record History Demo · Mock events and configurations only (2026-12-28, Pending Product Design Review).
   Every event belongs to one recordId; the shared memoryProvider follows the proposed API contract. People come from the
   shared Permission demo store. Times are relative to today so the timeline shows Hôm nay / Hôm qua. No business rule. */
window.SEVAGO_RECORD_HISTORY_DEMO_DATA=(()=>{
 'use strict';
 const D=()=>SEVAGO_RECORD_LAYOUT_DEMO_DATA,RH=()=>SEVAGO_RECORD_HISTORY;
 const p=id=>D().who(id).person;
 const pad=n=>String(n).padStart(2,'0');
 // ago(days, 'HH:mm') → local ISO 'YYYY-MM-DDTHH:mm'
 function ago(days,time='09:00'){const d=new Date();d.setDate(d.getDate()-days);const [h,m]=time.split(':');d.setHours(+h,+m,0,0);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());}
 const ev=(recordId,id,o)=>({recordId,id:recordId+'·'+id,source:'user',...o});
 const LONG_BEFORE='Bag thuộc đơn hàng nội địa, giao theo kế hoạch tuần 03/2027. Kiểm tra phôi theo tiêu chuẩn chung.';
 const LONG_AFTER='Bag chuyển sang đơn hàng xuất khẩu ưu tiên, giao trong tuần 02/2027.\n\nYêu cầu kiểm tra phôi 100% trước công đoạn Đánh bóng; ghi nhận trọng lượng sau mỗi công đoạn để đối chiếu với tiêu chuẩn hao hụt của khách hàng. Đá CZ dùng lô CZ-2026-118, kiểm tra màu trước khi gắn.';

 /* ---------- 01 Nhân sự ---------- */
 function hr(id){return [
  ev(id,'h6',{at:ago(0,'09:30'),actor:p('NV003'),action:'update',title:'Cập nhật thông tin nhân sự',reason:'Điều chỉnh theo Quyết định QĐ-NS-2026-118 (Mock).',changes:[
   {key:'department',label:'Phòng ban',before:'Phòng Kỹ thuật',after:'Phòng Sản xuất'},{key:'title',label:'Chức vụ',before:'Nhân viên',after:'Chuyên viên'},
   {key:'shift',label:'Ca làm việc',before:'HC-VP',after:'HC-SX'},{key:'team',label:'Nhóm',before:'Nhóm Thiết kế',after:'Nhóm Kế hoạch sản xuất'},
   {key:'dependants',label:'Số người phụ thuộc',type:'integer',before:0,after:1},{key:'phone',label:'Số điện thoại',before:'0903 112 233',after:'0903 112 233'},
   {key:'idNumber',label:'Số CCCD',before:'079 090 001 234',after:'079 090 009 876'},{key:'salary',label:'Lương cơ bản',type:'currency',before:12000000,after:14500000}]}),
  ev(id,'h5',{at:ago(1,'16:10'),actor:p('NV003'),action:'update',title:'Thay đổi phòng ban',changes:[{key:'department',label:'Phòng ban',before:'Phòng Thiết kế',after:'Phòng Kỹ thuật'}]}),
  ev(id,'h4',{at:ago(1,'08:02'),source:'system',action:'system',title:'Đồng bộ mã chấm công',summary:'Đồng bộ tự động từ hệ thống chấm công (Mock).',changes:[{key:'attendanceCode',label:'Mã chấm công',before:'',after:'CC-1024'}]}),
  ev(id,'h3',{at:ago(3,'14:25'),actor:p('NV010'),action:'update',title:'Thay đổi chức danh',changes:[{key:'title',label:'Chức danh',before:'Thực tập sinh',after:'Nhân viên'}]}),
  ev(id,'h2',{at:ago(5,'10:40'),actor:p('NV010'),action:'update',title:'Thay đổi ca làm việc',changes:[{key:'shift',label:'Ca làm việc',before:'HC-SX',after:'HC-VP'}]}),
  ev(id,'h1',{at:ago(30,'08:30'),actor:p('NV002'),action:'create',title:'Tạo hồ sơ nhân sự',summary:'Khởi tạo hồ sơ từ đợt tuyển dụng tháng 11.'})];}
 // Restricted Data: CCCD shown as “Bị hạn chế”; salary hidden (counted, not rendered). UI only — the API must enforce it.
 const hrAccess=c=>c.key==='idNumber'?'restricted':c.key==='salary'?'hidden':'visible';

 /* ---------- 02 Mua hàng ---------- */
 function purchase(id){const row=(op,key,label,changes)=>({table:'Danh sách vật tư',op,key,label,changes});return [
  ev(id,'p8',{at:ago(0,'10:05'),actor:p('NV002'),action:'approval-submit',note:'Gửi phê duyệt cấp Trưởng bộ phận.'}),
  ev(id,'p7',{at:ago(0,'09:40'),actor:p('NV002'),action:'rows',title:'Cập nhật danh sách vật tư',rows:[row('added','VT-0005','Đá Zirconia'),row('updated','VT-0002','Bánh đánh bóng nỉ 4"',[{key:'qty',label:'Số lượng',type:'integer',before:100,after:200}]),row('removed','VT-0003','Phụ liệu')]}),
  ev(id,'p6',{at:ago(1,'15:20'),actor:p('NV002'),action:'update',title:'Thay đổi số lượng',changes:[{key:'qty',label:'Số lượng',type:'integer',before:1000,after:1500}]}),
  ev(id,'p5',{at:ago(1,'11:05'),actor:p('NV002'),action:'update',title:'Thay đổi ngày cần hàng',changes:[{key:'needed',label:'Ngày cần hàng',type:'date',before:'2027-01-05',after:'2027-01-10'}],reason:'Nhà cung cấp giao chậm 5 ngày.'}),
  ev(id,'p4',{at:ago(3,'16:45'),actor:p('NV005'),action:'rows',title:'Cập nhật danh sách vật tư',rows:[
   row('added','VT-1033','Bột đánh bóng xanh'),row('added','VT-1034','Dây cưa lọng 2/0'),row('added','VT-1035','Ống hút bụi'),
   ...['VT-1021','VT-1022','VT-1023','VT-1024','VT-1025'].map((k,i)=>row('updated',k,['Bánh đánh bóng nỉ 4"','Mũi khoan kim cương 0.8mm','Giấy nhám P1200','Đèn LED bàn kim hoàn','Khẩu trang than hoạt tính'][i],[{key:'qty',label:'Số lượng',type:'integer',before:[10,4,25,2,60][i],after:[12,6,40,2,80][i]},...(i===3?[{key:'price',label:'Đơn giá',type:'currency',before:3600000,after:3450000}]:[])])),
   row('removed','VT-1029','Bộ dũa kim hoàn'),row('removed','VT-1030','Kìm mũi nhọn')]}),
  ev(id,'p3',{at:ago(3,'16:46'),actor:p('NV005'),action:'update',title:'Cập nhật giá trị đề nghị',changes:[{key:'total',label:'Tổng giá trị',type:'currency',before:120000000,after:128500000},{key:'supplier',label:'Nhà cung cấp',type:'reference',before:[{id:'NCC-0040',label:'NCC-0040 · Kim Hoàn Phát'}],after:[{id:'NCC-0042',label:'NCC-0042 · Vật tư Kim Hoàn Việt'}]}]}),
  ev(id,'p2',{at:ago(4,'09:12'),actor:p('NV002'),action:'attachment',attachments:[{op:'added',name:'bao-gia-nha-cung-cap.pdf',size:'180 KB'},{op:'added',name:'danh-sach-vat-tu.xlsx',size:'42 KB'}]}),
  ev(id,'p1',{at:ago(6,'08:50'),actor:p('NV002'),action:'create',title:'Tạo đề nghị mua hàng'})];}

 /* ---------- 03 Bag ---------- */
 function bag(id){return [
  ev(id,'b6',{at:ago(0,'08:15'),source:'system',action:'system',title:'Tự động nâng độ ưu tiên',summary:'Bag sắp quá hạn kế hoạch (quy tắc Mock).',changes:[{key:'priority',label:'Độ ưu tiên',type:'status',before:{label:'Cao',tone:'amber'},after:{label:'Khẩn',tone:'red'}}]}),
  ev(id,'b5',{at:ago(0,'07:00'),source:'system',action:'system',title:'Đồng bộ kế hoạch từ MO',changes:[{key:'planEnd',label:'Ngày hoàn thành kế hoạch',type:'date',before:'2027-01-12',after:'2027-01-08'}]}),
  ev(id,'b4',{at:ago(1,'14:00'),actor:p('NV021'),action:'update',title:'Thay đổi độ ưu tiên',reason:'Đơn hàng xuất khẩu đẩy lịch giao.',changes:[{key:'priority',label:'Độ ưu tiên',type:'status',before:{label:'Bình thường',tone:'neutral'},after:{label:'Cao',tone:'amber'}}]}),
  ev(id,'b3',{at:ago(2,'10:20'),actor:p('NV021'),action:'update',title:'Cập nhật thông tin Bag',changes:[
   {key:'note',label:'Ghi chú sản xuất',type:'longtext',before:LONG_BEFORE,after:LONG_AFTER},{key:'planQty',label:'Số lượng kế hoạch',type:'integer',before:3,after:4},
   {key:'inputWeight',label:'TL IN',type:'decimal',numberFormat:{decimalPlaces:4},before:7.5,after:7.525},{key:'color',label:'Màu vật liệu',type:'select',before:'Y',after:'W'},
   {key:'stoneWeight',label:'TL đá',type:'decimal',numberFormat:{decimalPlaces:4},before:0,after:null}]}),
  ev(id,'b2',{at:ago(2,'10:21'),actor:p('NV021'),action:'assign',title:'Thay đổi người phụ trách',changes:[{key:'owner',label:'Người phụ trách',type:'person',before:p('NV010'),after:p('NV021')}]}),
  ev(id,'b1',{at:ago(9,'07:30'),source:'system',action:'create',title:'Tạo Bag từ MO',summary:'Tạo tự động khi phát hành lệnh sản xuất (Mock).'})];}

 /* ---------- 04 Đề xuất: content edits + an earlier round (fixed dates); the current round comes live from the workflow ---------- */
 function proposal(id){const req=p('NV002'),boss=p('NV003');return [
  ev(id,'d1',{at:'2026-12-12T08:30',actor:req,action:'create',title:'Khởi tạo đề xuất',summary:id+' · khởi tạo bản nháp.'}),
  ev(id,'d2',{at:'2026-12-12T08:55',actor:req,action:'update',title:'Chỉnh sửa nội dung',changes:[{key:'content',label:'Nội dung đề xuất',type:'longtext',before:'Đề xuất bổ sung vật tư cho chuyền hoàn thiện.',after:'Đề xuất bổ sung thiết bị và vật tư tiêu hao cho chuyền hoàn thiện nhằm đáp ứng kế hoạch sản xuất quý I.\n\nPhạm vi gồm 12 hạng mục vật tư và 02 thiết bị phụ trợ.'}]}),
  ev(id,'d3',{at:'2026-12-13T09:00',actor:req,action:'approval-submit',title:'Gửi phê duyệt (vòng 1)'}),
  ev(id,'d4',{at:'2026-12-15T14:30',actor:boss,action:'approval-request-changes',title:'Yêu cầu chỉnh sửa (vòng 1)',reason:'Bổ sung so sánh chi phí vận hành 12 tháng.'}),
  ev(id,'d5',{at:'2026-12-19T16:00',actor:req,action:'update',title:'Chỉnh sửa nội dung',changes:[{key:'amount',label:'Giá trị đề xuất',type:'currency',before:120000000,after:128500000}],attachments:[{op:'added',name:'so-sanh-chi-phi-12-thang.xlsx',size:'36 KB'}]})];}
 // Workflow log of the Approval demo (newest first: {at:'dd/mm/yyyy hh:mm', actor, status:{label}, kind, text, reason}) → events.
 const toISO=v=>{const d=String(v).match(/(\d{2})\/(\d{2})\/(\d{4})/),t=String(v).match(/(\d{1,2}):(\d{2})/);return d?d[3]+'-'+d[2]+'-'+d[1]+'T'+(t?pad(t[1])+':'+t[2]:'00:00'):String(v);};
 function approvalEvents(id,log=[]){return log.slice().reverse().map((x,i)=>{const l=String(x.status?.label||'').toLowerCase();
  const action=x.kind==='approved'?'approval-approve':x.kind==='rejected'?'approval-reject':x.kind==='returned'?'approval-request-changes':l.includes('thu hồi')?'approval-recall':l.includes('chuyển')?'approval-reassign':'approval-submit';
  return ev(id,'w'+i,{at:toISO(x.at),actor:x.actor?.person||x.actor,action,title:x.status?.label,note:x.text||undefined,reason:x.reason||undefined});});}

 /* ---------- Standard (Worker Team) · Comparison (Điều chuyển) ---------- */
 function team(id){return [
  ev(id,'t3',{at:ago(1,'16:05'),actor:p('NV021'),action:'update',title:'Cập nhật Ca làm việc',changes:[{key:'shift',label:'Ca làm việc',before:'Ca 2 · 14:00 – 22:00',after:'Ca 1 · 06:00 – 14:00'}]}),
  ev(id,'t2',{at:ago(8,'10:12'),actor:p('NV003'),action:'assign',title:'Thay đổi tổ trưởng',changes:[{key:'leader',label:'Tổ trưởng',type:'person',before:p('NV010'),after:p('NV021')}]}),
  ev(id,'t1',{at:ago(87,'08:30'),actor:p('NV003'),action:'create',title:'Tạo tổ sản xuất'})];}
 function transfer(id){return [
  ev(id,'c4',{at:ago(0,'10:30'),actor:p('NV010'),action:'approval-approve',note:'Đồng ý điều chuyển từ 01/01/2027.'}),
  ev(id,'c3',{at:ago(2,'09:00'),actor:p('NV003'),action:'approval-submit'}),
  ev(id,'c2',{at:ago(2,'08:40'),actor:p('NV003'),action:'update',title:'Cập nhật thông tin điều chuyển',changes:[{key:'effective',label:'Ngày hiệu lực',type:'date',before:'2026-12-15',after:'2027-01-01'},{key:'toDept',label:'Phòng ban mới',before:'Phòng Kế hoạch',after:'Phòng Sản xuất'}]}),
  ev(id,'c1',{at:ago(3,'15:00'),actor:p('NV003'),action:'create',title:'Tạo quyết định điều chuyển'})];}

 /* ---------- 05 UI States generator ---------- */
 const NAMES=['NV002','NV003','NV005','NV010','NV021'];
 function generated(id,{count=12,type='mix'}={}){const out=[];for(let i=0;i<count;i++){const kind=type==='mix'?['update','rows','system','approval','multi','long','attachment','create'][i%8]:type;const day=Math.floor(i/4),time=pad(17-(i%4)*2)+':'+pad((i*7)%60),actor=p(NAMES[i%NAMES.length]),n=i+1;
   const base={at:ago(day,time),actor,title:undefined};
   if(kind==='update')out.push(ev(id,'g'+n,{...base,action:'update',changes:[{key:'qty',label:'Số lượng',type:'integer',before:1000+i*10,after:1500+i*10}]}));
   else if(kind==='multi')out.push(ev(id,'g'+n,{...base,action:'update',title:'Cập nhật nhiều trường',changes:Array.from({length:20},(_,j)=>({key:'f'+j,label:'Thuộc tính '+(j+1),before:'Giá trị cũ '+(j+1),after:'Giá trị mới '+(j+1)}))}));
   else if(kind==='long')out.push(ev(id,'g'+n,{...base,action:'update',changes:[{key:'note',label:'Mô tả',type:'longtext',before:LONG_BEFORE,after:LONG_AFTER+' '+LONG_AFTER}]}));
   else if(kind==='rows')out.push(ev(id,'g'+n,{...base,action:'rows',rows:Array.from({length:10},(_,j)=>({table:'Danh sách vật tư',op:j<3?'added':j<8?'updated':'removed',key:'VT-'+String(2000+j),label:'Vật tư Mock '+(j+1),changes:j>=3&&j<8?[{key:'qty',label:'Số lượng',type:'integer',before:j*10,after:j*10+5}]:[]}))}));
   else if(kind==='system')out.push(ev(id,'g'+n,{...base,source:'system',action:'system',title:'Đồng bộ tự động',summary:'Đồng bộ dữ liệu từ hệ thống nguồn (Mock).'}));
   else if(kind==='approval')out.push(ev(id,'g'+n,{...base,action:['approval-submit','approval-approve','approval-reject','approval-request-changes','approval-return','approval-recall','approval-reassign'][i%7],reason:i%7===2?'Thiếu chứng từ đối chiếu (Mock).':undefined}));
   else if(kind==='attachment')out.push(ev(id,'g'+n,{...base,action:'attachment',attachments:[{op:'added',name:'tai-lieu-'+n+'.pdf'}]}));
   else out.push(ev(id,'g'+n,{...base,action:'create'}));}
  return out;}

 /* ---------- configurations ---------- */
 const KIND={standard:'team',profile:'hr',transaction:'purchase',operational:'bag',approval:'proposal',comparison:'transfer',split:'proposal'};
 const SOURCES={hr,purchase,bag,proposal,team,transfer};
 const APPROVAL=new Set(['purchase','proposal','transfer']);
 // config(kind, {recordId, recordName, placement, size, ...}) → `history` option for SEVAGO_RECORD_LAYOUT.
 function config(kind,{recordId,index=0,placement='header',size='M',live,...rest}={}){const fixed=SOURCES[kind]?SOURCES[kind](recordId,index):[],events=live?()=>[...fixed,...approvalEvents(recordId,live())]:fixed;
  return {enabled:true,recordId,placement,size,approval:APPROVAL.has(kind),provider:RH().memoryProvider(events,kind==='hr'?{fieldAccess:hrAccess}:{}),...(kind==='hr'?{fieldAccess:hrAccess,restrictedNotice:'Một số giá trị nhạy cảm bị ẩn theo quyền xem của bạn (Mock).'}:{}),...rest};}
 // UI States: count 0 / 1 / 12 / 120 · state ready / loading / error / permission · type · visibility full / restricted / none.
 function states(recordId,{count=12,state='ready',type='mix',visibility='full',placement='header',size='M'}={}){const events=generated(recordId,{count:Number(count),type});
  const access=visibility==='restricted'?c=>/^f(1|3|5)$|^qty$/.test(c.key)?'restricted':c.key==='f7'?'hidden':'visible':undefined;
  const provider=state==='loading'?()=>new Promise(()=>{}):RH().memoryProvider(events,{fail:state==='error',deny:state==='permission',fieldAccess:access});
  return {enabled:true,recordId,placement,size,approval:true,canView:visibility!=='none',provider,...(access?{fieldAccess:access,restrictedNotice:'Một số giá trị bị ẩn theo quyền xem của bạn.'}:{})};}
 return Object.freeze({KIND,ago,config,states,generated,approvalEvents,events:{hr,purchase,bag,proposal,team,transfer}});
})();
