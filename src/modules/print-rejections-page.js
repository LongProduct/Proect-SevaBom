/* Independent read-only demo. Production export/permissions deliberately unconfigured. */
window.SEVAGO_PRINT_REJECTIONS_PAGE=Object.freeze({create({section,state,data}){
 const statuses=['Đang chờ xử lý','Đã duyệt','Đã từ chối'];state.status??=statuses[0];
 const schema=[
  ['worker','Công nhân','text',140],['seat','Seat','text',90],['wc','WC','text',130],['line','Line','text',120],['workshop','Xưởng','text',140],['site','Site','text',120],['po','Mã PO','text',160],['bag','Mã Bag','text',175],['weight','Trọng lượng trước IN','number',190],['quantity','Số lượng','number',110],['length','Chiều dài','number',130],['reason','Lý do từ chối Bag','longtext',300],['sentAt','Ngày gửi','datetime',180],['status','Trạng thái','select',175],['responseReason','Lý do từ chối xác nhận','longtext',300],['respondedAt','Ngày phản hồi','datetime',180],['operation','Công đoạn','text',200],['product','Mã sản phẩm','text',175]
 ].map(([key,label,type,width])=>({key,label,type,width,...(key==='status'?{options:statuses}:{})}));
 const reasons=['Bề mặt chưa đạt yêu cầu kiểm tra trước IN.','Sai thông tin trên phiếu chuyển công đoạn.','Cần kiểm tra lại số lượng và đối chiếu chứng từ bàn giao trước khi xác nhận.','Thông tin kiểm tra:\nBề mặt có vết xước nhỏ.\nĐề nghị kiểm tra lại tại công đoạn hoàn thiện.'];
 data.records=Array.from({length:60},(_,i)=>{const site=i%2+1,workshop=Math.floor(i/2)%2+1,line=Math.floor(i/4)%3+1,wc=Math.floor(i/12)%3+1,status=statuses[i<30?0:i<50?1:2];return {
  id:'print-rejection-demo-'+(i+1),worker:String(101+i%16).padStart(6,'0'),seat:i%9===0?null:'S-'+String(i%24+1).padStart(2,'0'),site:'SITE-'+site,workshop:`SITE-${site}/X-${workshop}`,line:`SITE-${site}/X-${workshop}/L-${line}`,wc:`SITE-${site}/X-${workshop}/L-${line}/WC-${wc}`,po:'DEMO-PO-'+String(i%15+1).padStart(5,'0'),bag:'DEMO-TCIN-'+String(i+1).padStart(5,'0'),weight:i%13===0?null:(12+i%18)+'.'+String(1250+i*137).padStart(4,'0'),quantity:i%11===0?0:1+i%25,length:i%8===0?null:(5+i%12)+'.'+String(125+i*7).padStart(3,'0'),reason:reasons[i%4],sentAt:`2026-11-${String(i%20+1).padStart(2,'0')}T08:${String(i%60).padStart(2,'0')}:00`,status,responseReason:i<50?null:'Không đủ thông tin xác nhận. Đề nghị bổ sung biên bản kiểm tra và đối chiếu mã Bag trước khi gửi lại.',respondedAt:i<30?null:`2026-11-${String(i%20+2).padStart(2,'0')}T14:30:00`,operation:i%7===0?'Hoàn thiện bề mặt – kiểm tra chất lượng trước công đoạn IN':'Kiểm tra trước IN',product:'DEMO-SP-'+String(i%19+1).padStart(5,'0')
 };});
 const rows=()=>data.records.filter(r=>r.status===state.status);let host=null,visible=true,ready=false;
 const layout=SEVAGO_UI.createDataPage({section,title:'Quản lý từ chối In',primaryTabs:{items:statuses.map(key=>({key,label:key})),onChange(key){state.status=key;update();}}});
 const loading=document.createElement('p');loading.setAttribute('role','status');loading.textContent='Đang tải dữ liệu demo…';layout.slot.append(loading);
 const exportDescription='Chỉ xuất dữ liệu DEMO thuộc tab hiện tại, sau bộ lọc và tìm kiếm, trên tất cả trang; đủ 18 trường. Không kết nối Production.';
 function exportDemo(api){let records=api.getRows();const query=(api.snapshot().query||'').toLocaleLowerCase('vi');if(query)records=records.filter(record=>schema.some(column=>String(record[column.key]??'').toLocaleLowerCase('vi').includes(query)));SEVAGO_BAG_EXPORT.download(records,schema,{filename:'SEVAGO_Tu_choi_IN_DEMO.xlsx',sheetName:'Từ chối IN - DEMO'});}
 function update(){layout.setTabs({primary:state.status});host?.api.setData(rows());}
 async function initialize(){try{
 host=await SEVAGO_UI.createTable(layout.slot,{id:'manufacturing-execution-print-rejections',moduleId:'manufacturing-execution',pageId:'print-rejections',storageKey:'sevago-me-print-rejections-v1',schema,primaryKey:'bag',data:rows(),totalCount:()=>rows().length,selectionLabel:'bản ghi',searchPlaceholder:'Tìm kiếm mã Bag...',columnGroups:false,defaultPinnedColumns:['worker'],toolIds:['refresh','states','reset'],toolbar:{order:['filter','sort','group','search','columns','more'],features:{date:false,status:false}},reloadData:async()=>rows(),
 primaryLabel:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5"/></svg><span>Xuất Excel từ chối IN</span>' ,primaryTitle:exportDescription,actions:{selection:false,primary:exportDemo},
 renderCell(record,column,{value,marked,esc}){
  if(value==null)return null;
  if(['weight','length'].includes(column.key))return `<span class="numeric">${marked(String(value))}</span>`;
  if(['po','bag','product','wc','operation'].includes(column.key))return `<button class="record-link clip" data-open-record="${esc(record.id)}">${marked(String(value))}</button>`;
  if(column.key==='status'){const color=value===statuses[1]?'green':value===statuses[2]?'red':'';return `<span class="cell-chip ${color}"${value===statuses[0]?' style="background:#fffaeb;color:#8f5700;border-color:#ffedb5"':''}>${esc(value)}</span>`;}return null;
 },onOpenRecord(record,{showDialog,esc}){if(record)showDialog('Thông tin từ chối IN · '+record.bag,`<div class="detail-grid">${schema.map(c=>`<div class="field-label">${esc(c.label)}<div class="detail-value">${record[c.key]==null?'—':esc(String(record[c.key]))}</div></div>`).join('')}</div>`);}
 });
 host.iframe.contentDocument.querySelector('#create').setAttribute('aria-description',exportDescription);
 loading.remove();ready=true;if(!visible)host.api.suspend();return host;
 }catch(error){console.error('Print rejection demo initialization failed',error);loading.textContent='Không thể tải dữ liệu demo. Nhấn để thử lại.';loading.tabIndex=0;loading.onclick=initialize;loading.onkeydown=e=>{if(e.key==='Enter')initialize();};return null;}}
 update();const promise=initialize();return {ready:promise,activate(){visible=true;host?.api.resume();},deactivate(){visible=false;host?.api.suspend();},snapshot:()=>({ready,status:state.status,records:data.records.length,statusCounts:Object.fromEntries(statuses.map(s=>[s,data.records.filter(r=>r.status===s).length])),table:host?.api.snapshot()}),getHost:()=>host};
}});
