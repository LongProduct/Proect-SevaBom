/* Additive Component-page adapter. Original Master Table remains mounted and isolated. */
(()=>{
 if(!window.SEVAGO_PLAYGROUND)return;
 const workspace=document.querySelector('.workspace'),main=workspace.querySelector('main'),master=main.querySelector('[data-page-id=master-table-demo]'),section=document.createElement('section');section.hidden=true;section.dataset.pageId='master-record-demo';main.append(section);let record=null;
 document.addEventListener('sevago:module-change',({detail:{id,page}})=>{if(id!=='component'){record?.deactivate();return}const show=page==='master-record-demo';main.classList.toggle('mr-demo-active',show);master.hidden=show;section.hidden=!show;SEVAGO_PLAYGROUND.setPageActive(show?'master-record-demo':'master-table-demo');if(show){SEVAGO_MODULE.suspend();record??=SEVAGO_RECORD_DEMO_PAGE.create({section});record.activate()}else{record?.deactivate();SEVAGO_MODULE.resume()}});
 window.SEVAGO_RECORD_DEMO=Object.freeze({snapshot:()=>record?.snapshot()||null});
})();
