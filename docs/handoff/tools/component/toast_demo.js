/* Existing D-14 interactive controls; uses the actual Shared Toast, no second renderer. */
window.SEVAGO_TOAST_HANDOFF=Object.freeze({mount(){
 const element=document.createElement('section'),owner={},scope=SEVAGO_TOAST.scope(owner),labels={success:'Chỉnh sửa thông tin thành công.',error:'Không thể lưu thông tin. Vui lòng thử lại.',warning:'Vui lòng kiểm tra thông tin đã nhập.',info:'Đã khôi phục dữ liệu Demo.'};let sequence=0;
 element.id='hf-toast-controls';element.style.cssText='position:fixed;right:16px;bottom:16px;z-index:2000;max-width:calc(100vw - 32px);display:flex;flex-wrap:wrap;gap:8px;padding:12px;border:1px solid #e4e6e6;border-radius:8px;background:white';element.setAttribute('aria-label','Toast Demo Controls');
 function run(type){scope.clear();const key='handoff-toast-'+crypto.randomUUID()+'-'+(++sequence);if(type==='stack'||type==='all')Object.keys(labels).forEach(t=>scope.show(labels[t],{type:t,key:key+t}));else if(type==='duplicate')for(let i=0;i<8;i++)scope.show(labels.success,{type:'success',key});else scope.show(labels[type],{type,key})}
 for(const [key,label]of Object.entries({success:'Success',error:'Error',warning:'Warning',info:'Information',stack:'Stack',duplicate:'Duplicate'})){const b=document.createElement('button');b.className='btn';b.dataset.handoffToast=key;b.textContent=label;b.onclick=()=>run(key);element.append(b)}
 document.body.append(element);run('all');return {element,destroy(){scope.clear();element.remove()}};
}});
