// Handoff-only host. Mounts the real Keyboard Shortcuts Demo page; no copied Buttons or key handling.
window.SEVAGO_SHORTCUTS_HANDOFF={mount(card=''){
 const section=document.createElement('section');section.id='hf-shortcuts';document.body.append(section);const page=SEVAGO_SHORTCUTS_DEMO_PAGE.create({section});page.activate();
 const target=card&&section.querySelector(`[data-ksd="${card}"]`);target?.scrollIntoView({block:'start'});
 return {element:target||section,page,destroy(){document.dispatchEvent(new PointerEvent('pointerdown'));page.deactivate();page.destroy();section.remove();}};
}};
