/* Value-driven offline SVG symbols. No production format or print workflow inferred. */
window.SEVAGO_BARCODE_PREVIEW=(()=>{
 let portal,dialog,current=null,svgText='',symbolSize=null;
 const formats=new Set(['code128','qrcode','code39','ean13','ean8','upca','interleaved2of5']);
 function generate(value,config={}){
  const format=String(config.format||'code128').toLowerCase();
  if(!formats.has(format))throw Error('Định dạng mã chưa được hỗ trợ. Cần cấu hình định dạng hợp lệ.');
  if(typeof value!=='string'||!value.length)throw Error('Không có giá trị mã.');
  if(value.length>1024||format!=='qrcode'&&/[^\x20-\x7e]/.test(value))throw Error('Giá trị mã không hợp lệ cho định dạng đã chọn.');
  const qr=format==='qrcode',scale=Number(config.scale??2);
  if(!Number.isInteger(scale)||scale<2||scale>8)throw Error('Tỷ lệ mã cần là số nguyên từ 2 đến 8.');
  try{
   const svg=bwipjs.toSVG({bcid:format,text:value,scale,...(qr?{eclevel:'M'}:{height:18}),paddingwidth:qr?8:12,paddingheight:8,backgroundcolor:'FFFFFF',barcolor:'000000',includetext:false});
   const match=svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);if(!match)throw Error('Không thể tạo hình mã.');
   const width=Number(match[1]),height=Number(match[2]);return {svg,width,height,format,scale};
  }catch{throw Error('Giá trị mã không hợp lệ cho định dạng đã chọn.');}
 }
 function status(text){dialog.querySelector('#barcode-feedback').textContent=text;}
 function measure(){
  if(!current||!dialog.open)return;const stage=dialog.querySelector('.barcode-stage'),fits=symbolSize&&symbolSize.width<=stage.clientWidth-16&&symbolSize.height<=stage.clientHeight-16;
  dialog.querySelector('.barcode-symbol').hidden=!fits;dialog.querySelector('#barcode-error').hidden=Boolean(fits);
  if(symbolSize&&!fits)dialog.querySelector('#barcode-error').textContent='Mã quá dài hoặc vùng hiển thị quá nhỏ để quét an toàn. Hãy mở rộng cửa sổ hoặc dùng thiết bị phù hợp.';
  dialog.querySelector('#barcode-download').disabled=!fits;dialog.querySelector('#barcode-print').disabled=!fits;
 }
 async function copy(){const source=current,value=source?.value;if(value===undefined)return;try{await navigator.clipboard.writeText(value);if(current===source)status('Đã sao chép mã.');}catch{if(current===source)status('Không thể truy cập Clipboard. Chọn giá trị đầy đủ và nhấn Ctrl/Cmd+C.');}}
 function mount(){if(portal)return;
  portal=SEVAGO_MODAL_PORTAL.create({className:'sevago-barcode-modal',labelledBy:'barcode-title',html:'<div class="dialog-header"><h2 id="barcode-title">Xem mã vạch</h2><button data-modal-close aria-label="Đóng">'+globalThis.SEVAGO_ICON.create({name:'close',size:16}).outerHTML+'</button></div><div class="barcode-body"><div id="barcode-field"></div><div id="barcode-value" tabindex="0"></div><div class="barcode-stage"><div class="barcode-symbol"></div><p id="barcode-error" role="status"></p></div><p class="muted">Đưa thiết bị quét hướng vào vùng mã trên nền trắng.</p><p id="barcode-feedback" role="status" aria-live="polite"></p></div><div class="barcode-footer"><button class="primary" id="barcode-copy">Sao chép mã</button><button class="btn" id="barcode-download" hidden>Tải SVG</button><button class="btn" id="barcode-print" hidden>In mã</button></div>',onClose(){current=null;}});dialog=portal.element;
  dialog.querySelector('#barcode-copy').onclick=copy;
  dialog.querySelector('#barcode-download').onclick=()=>{if(!current||!svgText)return;const url=URL.createObjectURL(new Blob([svgText],{type:'image/svg+xml'})),a=document.createElement('a');a.href=url;a.download='barcode.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  dialog.querySelector('#barcode-print').onclick=async()=>{const source=current;if(source?.config.actions?.print&&source.config.onPrint)try{await source.config.onPrint({value:source.value,format:source.format,svg:svgText});}catch{if(current===source)status('Không thể thực hiện thao tác in.');}};
  new ResizeObserver(measure).observe(dialog.querySelector('.barcode-stage'));
 }
 return Object.freeze({generate,open({value,fieldLabel,config={},sourceCell}){
  mount();portal.open({sourceCell});current={value:String(value??''),config};svgText='';symbolSize=null;status('');
  dialog.querySelector('#barcode-field').textContent=fieldLabel||'Mã';dialog.querySelector('#barcode-value').textContent=current.value;
  const actions=config.actions||{};dialog.querySelector('#barcode-copy').hidden=actions.copy===false;
  dialog.querySelector('#barcode-download').hidden=actions.download!==true;dialog.querySelector('#barcode-print').hidden=actions.print!==true||typeof config.onPrint!=='function';
  const symbol=dialog.querySelector('.barcode-symbol');symbol.replaceChildren();dialog.querySelector('#barcode-error').textContent='';
  try{const result=generate(current.value,config);current.format=result.format;svgText=result.svg;symbolSize=result;symbol.innerHTML=svgText;const svg=symbol.querySelector('svg');svg.setAttribute('width',String(result.width));svg.setAttribute('height',String(result.height));svg.setAttribute('role','img');svg.setAttribute('aria-label','Mã '+current.value);}catch(error){dialog.querySelector('#barcode-error').textContent=error.message;}
  measure();
 },closeForDocument(owner){portal?.closeForDocument(owner);},close(immediate=false){portal?.close(immediate);}});
})();
