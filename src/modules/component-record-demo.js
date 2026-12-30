/* Additive Component-page adapter. Original Master Table remains mounted and isolated. */
(()=>{
 if(!window.SEVAGO_PLAYGROUND)return;
 const workspace=document.querySelector('.workspace'),main=workspace.querySelector('main'),master=main.querySelector('[data-page-id=master-table-demo]');
 const pages={'master-record-demo':{create:section=>SEVAGO_RECORD_DEMO_PAGE.create({section})},'form-fields-demo':{create:section=>SEVAGO_FORM_FIELDS_DEMO_PAGE.create({section})},'shortcuts-demo':{create:section=>SEVAGO_SHORTCUTS_DEMO_PAGE.create({section})},'numeric-demo':{create:section=>SEVAGO_NUMERIC_DEMO_PAGE.create({section})},'embedded-table-demo':{create:section=>SEVAGO_EMBEDDED_TABLE_DEMO_PAGE.create({section})},'selection-dialog-demo':{create:section=>SEVAGO_SELECTION_DIALOG_DEMO_PAGE.create({section})},'dialog-drawer-demo':{create:section=>SEVAGO_DIALOG_DRAWER_DEMO_PAGE.create({section})},'list-overview-demo':{create:section=>SEVAGO_LIST_OVERVIEW_DEMO_PAGE.create({section})},
  // Master Workflow Demo (2026-12-30, Draft · Pending PD review). Not in the Component Handoff build profile.
  ...(window.SEVAGO_BUILD_PROFILE==='component-handoff'||!window.SEVAGO_WORKFLOW_DEMO_PAGE?{}:{'master-workflow-demo':{create:section=>SEVAGO_WORKFLOW_DEMO_PAGE.create({section})}})};
 for(const [id,p]of Object.entries(pages)){p.section=document.createElement('section');p.section.hidden=true;p.section.dataset.pageId=id;main.append(p.section);p.instance=null;}
 document.addEventListener('sevago:module-change',({detail:{id,page}})=>{
  if(id!=='component'){for(const p of Object.values(pages))p.instance?.deactivate();return}
  const next=pages[page];main.classList.toggle('mr-demo-active',page==='master-record-demo');main.classList.toggle('ffd-active',page==='form-fields-demo');main.classList.toggle('ksd-active',page==='shortcuts-demo');main.classList.toggle('nmd-active',page==='numeric-demo');main.classList.toggle('etd-active',page==='embedded-table-demo');main.classList.toggle('sdd-active',page==='selection-dialog-demo');main.classList.toggle('mdd-active',page==='dialog-drawer-demo');main.classList.toggle('lod-active',page==='list-overview-demo');main.classList.toggle('mwd-active',page==='master-workflow-demo');master.hidden=Boolean(next);
  for(const p of Object.values(pages)){p.section.hidden=p!==next;if(p!==next)p.instance?.deactivate()}
  SEVAGO_PLAYGROUND.setPageActive(next?page:'master-table-demo');
  if(next){SEVAGO_MODULE.suspend();next.instance??=next.create(next.section);next.instance.activate()}else SEVAGO_MODULE.resume();
 });
 window.SEVAGO_SHORTCUTS_DEMO=Object.freeze({snapshot:()=>pages['shortcuts-demo'].instance?.snapshot()||null});
 window.SEVAGO_NUMERIC_DEMO=Object.freeze({snapshot:()=>pages['numeric-demo'].instance?.snapshot()||null,show:key=>pages['numeric-demo'].instance?.show(key),setValue:(k,v)=>pages['numeric-demo'].instance?.setValue(k,v),validate:()=>pages['numeric-demo'].instance?.validate(),tableApi:()=>pages['numeric-demo'].instance?.tableApi?.()||null});
 window.SEVAGO_EMBEDDED_TABLE_DEMO=Object.freeze({snapshot:()=>pages['embedded-table-demo'].instance?.snapshot()||null,show:key=>pages['embedded-table-demo'].instance?.show(key),controller:key=>pages['embedded-table-demo'].instance?.controller(key)||null});
 window.SEVAGO_SELECTION_DIALOG_DEMO=Object.freeze({snapshot:()=>pages['selection-dialog-demo'].instance?.snapshot()||null,show:key=>pages['selection-dialog-demo'].instance?.show(key)});
 window.SEVAGO_DIALOG_DRAWER_DEMO=Object.freeze({snapshot:()=>pages['dialog-drawer-demo'].instance?.snapshot()||null,show:key=>pages['dialog-drawer-demo'].instance?.show(key),controller:key=>pages['dialog-drawer-demo'].instance?.controller(key)||null});
 window.SEVAGO_LIST_OVERVIEW_DEMO=Object.freeze({snapshot:()=>pages['list-overview-demo'].instance?.snapshot()||null,show:key=>pages['list-overview-demo'].instance?.show(key),demo:key=>pages['list-overview-demo'].instance?.demo(key)||null,setState:id=>pages['list-overview-demo'].instance?.setState(id)});
 window.SEVAGO_WORKFLOW_DEMO=Object.freeze({snapshot:()=>pages['master-workflow-demo']?.instance?.snapshot()||null,page:()=>pages['master-workflow-demo']?.instance||null});
 window.SEVAGO_RECORD_DEMO=Object.freeze({snapshot:()=>pages['master-record-demo'].instance?.snapshot()||null});
 window.SEVAGO_FORM_FIELDS_DEMO=Object.freeze({snapshot:()=>pages['form-fields-demo'].instance?.snapshot()||null,select:(tab,view='fields')=>pages['form-fields-demo'].instance?.select(tab,view)});
})();
