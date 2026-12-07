/* One Shared Loading Spinner for the table state and the page placeholder before a table mounts. */
const SEVAGO_LOADING=Object.freeze({
 text:'Đang tải dữ liệu...',
 // 40px box, 4px stroke: radius 18 keeps the round stroke inside the viewBox.
 markup(){return `<svg class="sevago-spinner" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke-width="4" aria-hidden="true"><circle class="sevago-spinner-track" cx="20" cy="20" r="18"/><circle class="sevago-spinner-active" cx="20" cy="20" r="18" pathLength="100" stroke-dasharray="28 72" stroke-linecap="round"/></svg><p class="sevago-loading-text">${this.text}</p>`;},
 // Covers the table slot until the table is ready; the spinner sits where the table body will be.
 create({document:doc=document}={}){const element=doc.createElement('div');element.className='sevago-loading sevago-loading-slot';element.setAttribute('role','status');element.innerHTML=this.markup();return element;}
});
