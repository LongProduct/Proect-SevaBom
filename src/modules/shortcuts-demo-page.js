/* Keyboard Shortcuts Demo. Every Button is the shared Button with the shortcut property; every key runs the real
   dispatcher (SEVAGO_SHORTCUTS). Mock data only: no API, permission source or business rule is touched. */
window.SEVAGO_SHORTCUTS_DEMO_PAGE=Object.freeze({create({section}){
 const K=SEVAGO_SHORTCUTS,button=SEVAGO_RECORD.button,el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
 const state={rights:true,device:'desktop',count:0,rows:[]},log=[];let dialog=null,lines=null,form=null,disposed=false;
 section.dataset.pageId='shortcuts-demo';section.classList.add('sevago-config-page','ksd-page');

 // Page Header actions: Thêm mới [F2], Chỉnh sửa [F4] (needs one selected mock row and the edit right).
 const create=button('Thêm mới','add',true,{shortcut:'F2'}),edit=button('Chỉnh sửa','edit',false,{shortcut:'F4',allowed:()=>state.rights});
 create.dataset.ksdCreate='';edit.dataset.ksdEdit='';
 const layout=SEVAGO_UI.createDataPage({section,title:'Keyboard Shortcuts Demo',pageHeader:{actions:[{element:edit,priority:50},{element:create,primary:true,priority:100}]}});
 layout.header.setScopeSelector(el('span','ksd-mock','Dữ liệu Mock'));
 const body=el('div','ksd-body');layout.slot.append(body);

 // Event log: one handler serves mouse and keyboard; the source comes from the dispatcher.
 const logList=el('ol','ksd-log');logList.setAttribute('aria-live','polite');
 function record(action,b){const l=K.last(),key=l?.result==='run'&&l.button===b&&performance.now()-l.time<200;log.unshift(`${action} · ${key?'Phím '+b.dataset.shortcutText+' · phạm vi '+l.scope:'Chuột / Enter trên Button'}`);log.length=Math.min(log.length,8);paintLog();}
 function note(text){log.unshift(text);log.length=Math.min(log.length,8);paintLog();}
 function paintLog(){logList.replaceChildren(...(log.length?log:['Chưa có thao tác. Bấm Button hoặc phím tắt.']).map(t=>el('li','',t)));}
 // Keys that did not run are also explained (typing, disabled, loading, layer, no right).
 const why={typing:'Đang nhập liệu: Page Action không chạy.',layer:'Đang mở lớp nổi: action ngoài lớp đó không chạy.',repeat:'Giữ phím: chỉ chạy một lần.',field:'Esc: rời field đang nhập (một lớp).',scope:'Focus không nằm trong phạm vi của phím tắt.'};
 document.addEventListener('keyup',e=>{if(disposed||section.hidden)return;const l=K.last();if(!l||l.seen)return;l.seen=true;if(l.result==='blocked')note(`${K.label(l.combo)} bị chặn · ${l.reason}`);else if(why[l.result])note(`${K.label(l.combo)} · ${why[l.result]}`);});

 const card=(title,hint,id)=>{const c=el('section','ksd-card');c.dataset.ksd=id;const h=el('h2','',title);c.append(h);if(hint)c.append(el('p','ksd-hint',hint));body.append(c);return c;};
 const row=(...n)=>{const r=el('div','ksd-row');r.append(...n);return r;};

 // 1. Button variants and states. The card is a Form scope: click inside, then press the keys.
 const v=card('Button / Shortcut','Primary, Secondary, Icon Button, Disabled và Loading. Bấm vào thẻ rồi thử phím.','buttons');v.dataset.shortcutForm='';v.tabIndex=-1;
 const save=button('Lưu','save',true,{shortcut:'F8'}),cancel=button('Hủy','',false,{shortcut:'Escape'}),add=button('','add',false,{shortcut:'Mod+Enter',tooltip:'Thêm dữ liệu'});add.setAttribute('aria-label','Thêm dữ liệu');add.classList.add('ksd-icon');
 const send=button('Gửi duyệt','send',false,{shortcut:'F9',tooltip:'Gửi duyệt'}),sync=button('Đồng bộ','refresh',false,{shortcut:'Shift+F8'});send.disabled=true;send.title='Disabled: thiếu dữ liệu bắt buộc.';
 save.onclick=()=>record('Lưu',save);cancel.onclick=()=>record('Hủy',cancel);add.onclick=()=>record('Thêm dữ liệu (Icon Button)',add);send.onclick=()=>record('Gửi duyệt',send);
 sync.onclick=()=>{record('Đồng bộ · bắt đầu Loading 2 giây',sync);sync.setAttribute('aria-busy','true');sync.disabled=true;K.setLabel(sync,'Đang đồng bộ…');setTimeout(()=>{sync.removeAttribute('aria-busy');sync.disabled=false;K.setLabel(sync,'Đồng bộ');},2000);};
 v.append(row(save,cancel,add),row(send,sync),el('p','ksd-hint','Disabled và Loading kế thừa trạng thái Button: phím không chạy. Icon Button giữ 32px, phím tắt nằm trong tooltip.'));

 // 2. Page Header and Bottom Action Bar on a mock record.
 const r=card('Page Header & Bottom Action Bar','F2 thêm, F4 sửa dòng đang chọn. Trong form: F8 lưu (giữ validation), Esc hủy (hỏi lại khi có thay đổi).','record');
 const rights=el('label','ff-choice');const rightBox=el('input');rightBox.type='checkbox';rightBox.checked=true;rightBox.dataset.ksdRights='';rights.append(rightBox,el('span','','Có quyền Chỉnh sửa'));rightBox.onchange=()=>{state.rights=rightBox.checked;note('Quyền Chỉnh sửa: '+(state.rights?'có':'không'));};
 const list=el('ul','ksd-rows');list.setAttribute('role','listbox');list.setAttribute('aria-label','Bản ghi mock');
 const editor=el('div','ksd-editor');editor.hidden=true;editor.dataset.shortcutForm='';
 r.append(row(rights),list,editor);
 function paintRows(){list.replaceChildren(...state.rows.map((x,i)=>{const li=el('li','',x.name);li.setAttribute('role','option');li.tabIndex=0;li.setAttribute('aria-selected',String(x.selected));li.onclick=()=>{state.rows.forEach(y=>y.selected=y===x);paintRows();};return li;}));edit.disabled=state.rows.filter(x=>x.selected).length!==1;edit.title=edit.disabled?'Chọn đúng một bản ghi để chỉnh sửa.':'';if(!edit.disabled)K.decorate(edit);}
 state.rows=[{name:'Phiếu mock 001',selected:true},{name:'Phiếu mock 002',selected:false}];
 function openEditor(target){const isNew=!target;editor.hidden=false;list.hidden=true;create.disabled=edit.disabled=true;
  editor.replaceChildren();const head=el('div','ksd-editor-head');const back=button('','arrow_left');back.setAttribute('aria-label','Quay lại');back.classList.add('ksd-icon');head.append(back,el('h3','',isNew?'Tạo mới · Phiếu mock':'Chỉnh sửa · '+target.name));
  const fields=el('div','ksd-fields');const foot=el('footer','ksd-footer');const no=button('Hủy','',false,{shortcut:'Escape'}),yes=button(isNew?'Tạo mới':'Lưu thay đổi','save',true,{shortcut:'F8'});foot.append(no,yes);
  editor.append(head,fields,foot);form=SEVAGO_FORM_FIELDS.form({element:fields,fields:[{key:'name',label:'Tên phiếu',type:'text',required:true},{key:'qty',label:'Số lượng',type:'integer',required:true,min:1},{key:'note',label:'Ghi chú',type:'textarea'}],values:{name:target?.name||'',qty:target?1:null,note:''}});
  const start=JSON.stringify(form.getValue());
  const close=()=>{form?.destroy();form=null;editor.hidden=true;list.hidden=false;create.disabled=false;paintRows();(target?edit:create).focus();};
  no.onclick=async()=>{record('Hủy form',no);const changed=JSON.stringify(form.getValue())!==start;if(changed&&!await confirmLeave())return;close();};back.onclick=no.onclick;
  yes.onclick=()=>{record(isNew?'Tạo mới (F8)':'Lưu thay đổi (F8)',yes);if(!form.validate()){note('Validation giữ nguyên: còn field chưa hợp lệ.');return;}const values=form.getValue();if(isNew)state.rows.push({name:values.name||'Phiếu mới',selected:false});else target.name=values.name||target.name;note('Đã lưu (Mock).');close();};
  form.focus();}
 create.onclick=()=>{record('Thêm mới',create);openEditor(null);};edit.onclick=()=>{record('Chỉnh sửa',edit);openEditor(state.rows.find(x=>x.selected));};
 const ask=SEVAGO_RECORD.dialogs();const confirmLeave=()=>ask.ask({title:'Hủy thay đổi?',message:'Dữ liệu vừa nhập sẽ không được lưu.',confirmLabel:'Hủy thay đổi'});

 // 3. Editable table: Ctrl/Cmd + Enter adds a line while focus is in the table.
 const t=card('Editable Table / Keyboard Interaction','Focus vào bảng rồi bấm '+K.label('Mod+Enter')+' để thêm dòng. Tab / Shift + Tab đi giữa các ô, Enter xác nhận giá trị.','table');
 const host=el('div');t.append(host);lines=SEVAGO_EDITABLE_LINES.create({element:host,rows:[{id:'l1',code:'SP-01',name:'Nhẫn vàng mock',quantity:2}],onChange:rows=>note('Bảng có '+rows.length+' dòng.')});

 // 4. Modal scope: the page behind does not answer; Esc closes one layer; focus returns to the opener.
 const m=card('Modal Scope','Trong hộp thoại F2 / F4 của trang không chạy. F8 xác nhận trong hộp thoại; Esc đóng lớp trên cùng (danh sách trước, hộp thoại sau).','modal');
 const openModal=button('Mở hộp thoại','open_in_new');openModal.dataset.ksdModal='';m.append(row(openModal));
 openModal.onclick=()=>{record('Mở hộp thoại',openModal);dialog??=SEVAGO_MODAL_PORTAL.create({className:'ksd-dialog',labelledBy:'ksd-dialog-title',html:'',onClose(){note('Đã đóng hộp thoại; focus trả về Button mở.');}});
  dialog.element.innerHTML='<header class="dialog-header"><h2 id="ksd-dialog-title">Xác nhận điều phối (Mock)</h2></header><div class="ksd-dialog-body"></div><footer class="dialog-footer"></footer>';
  const f=SEVAGO_FORM_FIELDS.create({element:dialog.element.querySelector('.ksd-dialog-body'),field:{key:'line',label:'Chuyền',type:'select',options:['Chuyền 1','Chuyền 2','Chuyền 3'].map(v=>({value:v,label:v}))},value:'Chuyền 1'});
  const no=button('Hủy','',false,{shortcut:'Escape',showShortcut:true}),yes=button('Xác nhận','check',true,{shortcut:'F8'});no.dataset.modalClose='';yes.onclick=()=>{record('Xác nhận trong hộp thoại',yes);dialog.close();};
  dialog.element.querySelector('.dialog-footer').append(no,yes);dialog.open({sourceCell:openModal});dialog.element.addEventListener('close',()=>f.destroy(),{once:true});};

 // 5. Keyboard focus and clipboard in fields.
 const k=card('Keyboard Focus','Tab / Shift + Tab theo thứ tự field; Enter xác nhận giá trị, không gửi form; Ctrl/Cmd + C, V do field tự xử lý.','focus');
 const focusHost=el('div','ksd-fields');k.append(focusHost);const focusForm=SEVAGO_FORM_FIELDS.form({element:focusHost,fields:[{key:'a',label:'Mã Bag',type:'text'},{key:'b',label:'Số lượng',type:'integer'},{key:'c',label:'Công đoạn',type:'select',options:['Đúc','Chế tác','Đánh bóng'].map(v=>({value:v,label:v}))}],values:{a:'BAG-0001',b:12,c:'Đúc'}});
 const where=el('p','ksd-hint ksd-focus','Focus hiện tại: —');k.append(where);const track=()=>{const a=document.activeElement;if(section.contains(a))where.textContent='Focus hiện tại: '+(a.getAttribute('aria-label')||a.closest('.ff-field')?.querySelector('label')?.textContent||a.textContent||a.tagName).trim().slice(0,60);};document.addEventListener('focusin',track);

 // 6. Conflicts: reserved browser / OS keys are refused; two Buttons on one key in one scope are reported.
 const c=card('Shortcut Conflict','Phím của trình duyệt / hệ điều hành không được gán. Hai Button cùng phím trong một phạm vi bị cảnh báo.','conflict');c.dataset.shortcutForm='';c.tabIndex=-1;
 const table=el('table','ksd-table');table.innerHTML='<thead><tr><th>Phím thử gán</th><th>Kết quả</th></tr></thead>';const tb=el('tbody');for(const key of ['F5','Mod+W','Mod+P','F12','Mod+F','A','F2','Mod+Enter']){const res=K.check(key),tr=el('tr');tr.append(el('td','',K.label(res.combo)),el('td',res.ok?'ksd-ok':'ksd-bad',res.ok?'Dùng được':'Từ chối · '+res.reason));tb.append(tr);}table.append(tb);
 const dupA=button('Xuất A','',false,{shortcut:'F9'}),dupB=button('Xuất B','',false,{shortcut:'F9'});dupA.onclick=()=>record('Xuất A (Button đầu tiên thắng)',dupA);dupB.onclick=()=>record('Xuất B',dupB);
 const report=el('p','ksd-hint');const audit=()=>{const found=K.audit(c).filter(x=>x.problem==='duplicate');report.textContent=found.length?'Audit: '+found.map(x=>K.label(x.combo)+' · '+x.reason).join('; '):'Audit: không có xung đột.';};
 c.append(table,row(dupA,dupB),report);

 // 7. Supported shortcuts (from the shared mapping).
 const s=card('Danh sách phím tắt hỗ trợ','Chỉ chạy khi action tương ứng tồn tại, hiển thị, được cấp quyền và không bị vô hiệu hóa.','list');
 const map=el('table','ksd-table');map.innerHTML='<thead><tr><th>Phím</th><th>Hành động</th><th>Phạm vi</th></tr></thead>';const mb=el('tbody');
 for(const [key,action,scope]of [['F2','Thêm mới bản ghi','Page Header'],['F4','Chỉnh sửa bản ghi','Page Header / Record View'],['F8','Lưu / Xác nhận','Master Record, Modal'],['Escape','Đóng / Hủy một lớp','Theo ngữ cảnh'],['Mod+Enter','Thêm dòng','Editable Detail Table'],['Mod+C','Sao chép','Table / Form (component xử lý)'],['Mod+V','Dán dữ liệu','Editable Table / Form (component xử lý)'],['Tab','Trường tiếp theo','Form'],['Shift+Tab','Trường trước','Form'],['Enter','Xác nhận giá trị','Field']]){const tr=el('tr');const kb=el('kbd','sevago-kbd',K.label(K.normalize(key)));const td=el('td');td.append(kb);tr.append(td,el('td','',action),el('td','',scope));mb.append(tr);}
 map.append(mb);s.append(map,el('p','ksd-hint','Master Table giữ nguyên bộ phím riêng: mũi tên, Shift + mũi tên, Home / End, PageUp / PageDown, Ctrl/Cmd + C, Enter mở chi tiết, Ctrl/Cmd + F tìm kiếm; F2 trong bảng chỉ đọc chỉ báo không sửa được.'));

 // 8. Desktop / Tablet and the event log.
 const d=card('Desktop / Tablet','Tablet chỉ cảm ứng ẩn badge; Button vẫn bấm được. Tablet có bàn phím dùng phím như Desktop.','device');
 const seg=el('div','ksd-seg');seg.setAttribute('role','radiogroup');seg.setAttribute('aria-label','Thiết bị');for(const [id,label]of [['desktop','Desktop'],['tablet-keyboard','Tablet + bàn phím'],['tablet-touch','Tablet cảm ứng']]){const b=el('button','btn',label);b.type='button';b.setAttribute('role','radio');b.dataset.ksdDevice=id;b.onclick=()=>{state.device=id;section.dataset.device=id;seg.querySelectorAll('button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));note('Xem dạng '+label);};seg.append(b);}
 d.append(seg,el('h3','','Nhật ký thao tác'),logList);

 paintRows();paintLog();audit();section.dataset.device='desktop';seg.querySelector('button').setAttribute('aria-checked','true');
 return {activate(){section.hidden=false;layout.header.refreshActions();audit();},deactivate(){ask.close();dialog?.close(true);},
  snapshot:()=>({rows:state.rows.length,lines:host.querySelectorAll('tbody tr').length,log:[...log],editor:!editor.hidden,device:state.device,rights:state.rights}),
  destroy(){disposed=true;lines?.destroy();focusForm.destroy();form?.destroy();ask.destroy();dialog?.element.remove();document.removeEventListener('focusin',track);}};
}});
