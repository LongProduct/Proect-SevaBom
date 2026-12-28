/* Shared Person value contract. No employee identity is inferred from row IDs. */
window.SEVAGO_PERSON=(()=>{
 const types=new Set(['person','createdby','modifiedby']);
 const scalar=v=>typeof v==='string'||typeof v==='number'?String(v).trim():'';
 function normalize(value){
  if(value==null)return {employeeId:'',fullName:'',avatarUrl:''};
  if(typeof value==='string'||typeof value==='number'){
   const label=scalar(value),match=label.match(/^\[([^\]\r\n]+)\]\s*-\s*([\s\S]*)$/);
   return {employeeId:match?match[1].trim():'',fullName:match?match[2].trim():label,avatarUrl:''};
  }
  if(typeof value!=='object'||Array.isArray(value))return {employeeId:'',fullName:'',avatarUrl:''};
  const first=keys=>{for(const key of keys){const text=scalar(value[key]);if(text)return text;}return '';};
  return {employeeId:first(['employeeId','employeeCode','msnv','code']),fullName:first(['fullName','name']),avatarUrl:first(['avatarUrl','avatar'])};
 }
 function format(value){const p=normalize(value);return p.employeeId&&p.fullName?`[${p.employeeId}] - ${p.fullName}`:p.employeeId?`[${p.employeeId}]`:p.fullName;}
 function terms(value){const p=normalize(value);return [...new Set([p.employeeId,p.fullName,format(value)].filter(Boolean))];}
 function initials(value){const letters=normalize(value).fullName.match(/[\p{L}\p{M}]+/gu)||[];return letters.length?[letters[0],...(letters.length>1?[letters.at(-1)]:[])].map(word=>Array.from(word)[0]).join('').toLocaleUpperCase('vi'):'';}
 function avatarURL(value){const url=normalize(value).avatarUrl;return /^(?:https?:\/\/|blob:|data:image\/(?:png|jpe?g|gif|webp|avif|svg\+xml)[;,]|\.?\.?\/|\/)/i.test(url)||url&&!/^[a-z][a-z\d+.-]*:/i.test(url)&&!/[\u0000-\u001f]/.test(url)?url:'';}
 function render(value,{esc,marked,icon,type='person'}){
  const p=normalize(value),label=format(value);if(!label)return '<span class="empty-cell" aria-label="Trống">—</span>';
  const fallback=initials(value),photo=avatarURL(value);
  return `<span class="person-cell" aria-label="${esc(label)}"><span class="person-avatar" aria-hidden="true"><span class="initials">${fallback?esc(fallback):icon('person')}</span>${photo?`<img class="avatar person-avatar-photo" src="${esc(photo)}" alt="" decoding="async">`:''}</span><span class="person-label">${p.employeeId?`<span class="person-code clip">[${marked(p.employeeId)}]</span>`:''}${p.employeeId&&p.fullName?'<span class="person-separator"> - </span>':''}${p.fullName?`<span class="person-name clip">${marked(p.fullName)}</span>`:''}</span>${type!=='person'?icon(type==='createdby'?'plus':'edit','system-icon'):''}</span>`;
 }
 return Object.freeze({isType:type=>types.has(type),normalize,format,terms,initials,render,avatarURL});
})();
