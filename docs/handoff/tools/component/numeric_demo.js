// Handoff-only host. Mounts the real Numeric Components page (STD-NUM-001); no copied controls.
window.SEVAGO_NUMERIC_HANDOFF={mount(view='guide'){
 const section=document.createElement('section');section.id='hf-numeric';document.body.append(section);const page=SEVAGO_NUMERIC_DEMO_PAGE.create({section});page.activate();page.show(view);
 // The Handoff embeds an older Master Table engine (before UPDATE30 number format): its numeric cells do not match the application,
 // so the read-only table card is replaced by a pointer. Editable Lines, inputs and calculation run on the current shared sources.
 const note=()=>{const c=section.querySelector('[data-nmd=master]');if(c&&!c.dataset.hfNote){c.dataset.hfNote='1';[...c.children].slice(2).forEach(n=>n.hidden=true);const p=document.createElement('p');p.className='nmd-hint';p.textContent='Bảng Master Table trong Handoff dùng engine bảng phiên bản cũ nên không hiển thị đúng định dạng số mới. Xem bảng thật tại ứng dụng: Component → Numeric Components → Table Integration (#/apps/component/numeric-demo).';c.append(p);}};note();new MutationObserver(note).observe(section,{childList:true,subtree:true});
 return {element:section,page,show:v=>page.show(v),destroy(){document.dispatchEvent(new PointerEvent('pointerdown'));page.deactivate();page.destroy();section.remove();}};
}};
