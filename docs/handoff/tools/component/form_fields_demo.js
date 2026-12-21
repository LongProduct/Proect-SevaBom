// Handoff-only host. Mounts the real Form Fields Demo page; no copied controls.
window.SEVAGO_FORM_FIELDS_HANDOFF={mount(tab='text',view='fields'){
 const section=document.createElement('section');section.id='hf-form-fields';document.body.append(section);const page=SEVAGO_FORM_FIELDS_DEMO_PAGE.create({section});page.select(tab,view);
 return {element:section,page,destroy(){document.dispatchEvent(new PointerEvent('pointerdown'));page.destroy();section.remove();}};
}};
