/* One number presentation system. No formatted value is written back to records. */
(()=>{
'use strict';
const presets=Object.freeze({INTEGER:{decimalPlaces:0},WEIGHT:{decimalPlaces:4},PURE_GOLD:{decimalPlaces:4},WEIGHT_LOSS:{decimalPlaces:4},WEIGHT_RECOVERY:{decimalPlaces:4},PURITY:{range:[2,4]},KARAT:{catalog:true},LOSS_RATE:{decimalPlaces:4,percentage:true,unit:'%'},PERCENTAGE:{decimalPlaces:2,percentage:true,unit:'%',unitId:'PERCENT',semantic:'percentage',min:null,step:'0.01',allowNegative:false},UNIT_PRICE_VND:{range:[0,4],unit:'₫'},CURRENCY_VND:{decimalPlaces:0,unit:'₫',unitId:'VND',semantic:'currencyVND',min:null,step:'1',allowNegative:false},CURRENCY_USD:{decimalPlaces:2,unit:'$',unitPosition:'before'},DIMENSION:{range:[2,4]},CARAT:{decimalPlaces:4},
 // STD-NUM-001 semantic presets (docs/standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md).
 // Lượng weights: 4 fixed decimals, unit TL / L, min 0, step 0.0001, no negative unless the field allows it.
 GOLD_WEIGHT:{decimalPlaces:4,unitId:'TL',semantic:'goldWeight',min:'0',step:'0.0001',allowNegative:false},
 METAL_WEIGHT:{decimalPlaces:4,unitId:'TL',semantic:'metalWeight',min:'0',step:'0.0001',allowNegative:false},
 CONVERTED_STONE_WEIGHT:{decimalPlaces:4,unitId:'TL',semantic:'convertedStoneWeight',min:'0',step:'0.0001',allowNegative:false},
 GOLD_EQUIVALENT_9999:{decimalPlaces:4,unitId:'TL',semantic:'goldEquivalent9999',min:'0',step:'0.0001',allowNegative:false},
 MATERIAL_LOSS:{decimalPlaces:4,unitId:'TL',semantic:'materialLoss',min:'0',step:'0.0001',allowNegative:false},
 RECOVERY_WEIGHT:{decimalPlaces:4,unitId:'TL',semantic:'recoveryWeight',min:'0',step:'0.0001',allowNegative:false},
 // Purity scale is never guessed: the schema must declare percentageScale (percent 0–100 or ratio 0–1).
 GOLD_PURITY:{decimalPlaces:2,percentage:true,unit:'%',unitId:'PERCENT',semantic:'goldPurity',min:'0',step:'0.01',allowNegative:false},
 QUANTITY:{decimalPlaces:0,semantic:'quantity',min:'0',step:'1',allowNegative:false},
 CUSTOM:{range:[0,20],semantic:'customNumber'}});
// Unit of measure is data next to the number, never inside it. Codes not verified with Master Data stay null.
const units=Object.freeze({TL:{code:'TL',label:'Lượng',symbol:'L',group:'Weight',source:'STD-NUM-001 §4 (BA, chưa xác minh Confluence)'},GRAM:{code:null,label:'Gram',symbol:'g',group:'Weight'},KILOGRAM:{code:null,label:'Kilogram',symbol:'kg',group:'Weight'},CARAT:{code:null,label:'Carat',symbol:'ct',group:'Weight'},PIECE:{code:null,label:'Piece',symbol:'pcs',group:'Count'},METER:{code:null,label:'Meter',symbol:'m',group:'Length'},PERCENT:{code:null,label:'Phần trăm',symbol:'%',group:'Ratio'},VND:{code:null,label:'Việt Nam đồng',symbol:'₫',group:'Currency'}});
// STD-NUM-001 semantic type → preset. Legacy presets keep their UPDATE30 behaviour unless a semantic type is declared.
const semantics=Object.freeze({goldWeight:'GOLD_WEIGHT',metalWeight:'METAL_WEIGHT',convertedStoneWeight:'CONVERTED_STONE_WEIGHT',goldEquivalent9999:'GOLD_EQUIVALENT_9999',materialLoss:'MATERIAL_LOSS',recoveryWeight:'RECOVERY_WEIGHT',goldPurity:'GOLD_PURITY',quantity:'QUANTITY',currencyVND:'CURRENCY_VND',percentage:'PERCENTAGE',customNumber:'CUSTOM'});
const roundingPolicies=new Set(['half-up','half-even']);
const STD=Object.freeze({GOLD_WEIGHT:1,METAL_WEIGHT:1,CONVERTED_STONE_WEIGHT:1,GOLD_EQUIVALENT_9999:1,MATERIAL_LOSS:1,RECOVERY_WEIGHT:1,GOLD_PURITY:1,QUANTITY:1,CUSTOM:1});
const numericTypes=new Set(['number','currency','formula','progress','rating']);
function parse(value){
 const state=value===null?'null':value===undefined?'missing':typeof value==='string'&&!value.trim()?'empty':null;if(state)return {state};
 if(!['string','number','bigint'].includes(typeof value)||typeof value==='number'&&!Number.isFinite(value))return {state:'invalid'};
 const source=String(value).trim(),m=/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(source);if(!m)return {state:'invalid'};
 const exponent=Number(m[5]||0);if(!Number.isInteger(exponent)||Math.abs(exponent)>1000||source.length>4096)return {state:'invalid'};
 let digits=((m[2]||'0')+(m[3]||m[4]||'')).replace(/^0+(?=\d)/,''),scale=(m[3]||m[4]||'').length-exponent;
 if(scale<0){digits+='0'.repeat(-scale);scale=0;}while(scale>0&&digits.endsWith('0')){digits=digits.slice(0,-1)||'0';scale--;}
 const negative=m[1]==='-'&&/[1-9]/.test(digits),plain=digits.padStart(scale+1,'0'),canonical=(negative?'-':'')+(scale?plain.slice(0,-scale)+'.'+plain.slice(-scale):plain);
 return {state:'valid',digits,scale,negative,canonical};
}
function resolve(column={}){
 const input=column.numberFormat??column,semanticType=input.semanticType!=null&&(input!==column||semantics[input.semanticType])?input.semanticType:undefined,provided=column.numberFormat!=null||input.preset!=null||input.decimalPlaces!=null||input.thousandsSeparator!=null||input.sourcePrecision===true||semanticType!=null;
 if(semanticType!=null&&!semantics[semanticType])throw Error('Semantic type không hợp lệ: '+semanticType);
 const preset=input.preset??(semanticType?semantics[semanticType]:undefined),p=presets[preset];if(preset&&!p)throw Error('Preset không hợp lệ: '+preset);if(semanticType&&input.preset&&semantics[semanticType]!==input.preset)throw Error('Preset '+input.preset+' không khớp semantic type '+semanticType);
 let decimalPlaces=input.decimalPlaces??p?.decimalPlaces??2;
 if((p?.range||p?.catalog)&&input.decimalPlaces==null)throw Error(preset+' cần decimalPlaces cụ thể từ Column Schema');
 if(p?.decimalPlaces!=null&&input.decimalPlaces!=null&&decimalPlaces!==p.decimalPlaces)throw Error(preset+' dùng '+p.decimalPlaces+' decimal places; chọn Custom Number để thử precision khác');
 if(!Number.isInteger(decimalPlaces)||decimalPlaces<0||decimalPlaces>20||p?.range&&(decimalPlaces<p.range[0]||decimalPlaces>p.range[1]))throw Error('Precision không hợp lệ');
 const percentageScale=p?.percentage||!preset&&input.unit==='%'?input.percentageScale:null;if(p?.percentage&&!['ratio','percent'].includes(percentageScale))throw Error(preset+' cần percentageScale: ratio hoặc percent');
 const thousandsSeparator=input.thousandsSeparator??',',decimalSeparator=input.decimalSeparator??'.';
 if(!['',','].includes(thousandsSeparator)||decimalSeparator!=='.'||thousandsSeparator&&thousandsSeparator===decimalSeparator)throw Error('Separator không hợp lệ');
 if(input.trailingZero!=null&&typeof input.trailingZero!=='boolean')throw Error('Trailing Zero phải là boolean');
 const unitId=input.unitId??p?.unitId??null,uom=unitId?units[unitId]:null;if(unitId&&!uom)throw Error('Đơn vị không hợp lệ: '+unitId);
 const unitDisplay=input.unitDisplay??'short';if(!['none','short','full'].includes(unitDisplay))throw Error('Unit Display không hợp lệ');
 const symbol=String(input.unit??column.unit??uom?.symbol??p?.unit??(column.type==='currency'?'₫':'')),unit=unitDisplay==='none'?'':unitDisplay==='full'&&uom&&input.unit==null?uom.label:symbol,unitPosition=input.unitPosition??p?.unitPosition??'after';if(!['before','after'].includes(unitPosition))throw Error('Unit Position không hợp lệ');
 const semantic=p?.semantic&&(semanticType||preset in STD)?p.semantic:null,roundingPolicy=input.roundingPolicy??null;if(roundingPolicy!=null&&!roundingPolicies.has(roundingPolicy))throw Error('Rounding policy không hợp lệ');
 const extra=semantic?{semantic,unitId,unitCode:uom?.code??null,unitLabel:uom?.label??'',unitSymbol:symbol,unitDisplay,roundingPolicy,allowNegative:input.allowNegative??p.allowNegative??true,min:input.min??p.min??null,max:input.max??p.max??null,step:input.step??p.step??(decimalPlaces?'0.'+'0'.repeat(decimalPlaces-1)+'1':'1')}:{};
 return {preset:preset||null,decimalPlaces,thousandsSeparator,decimalSeparator,trailingZero:input.trailingZero??Boolean(provided),unit,unitPosition,percentageScale:percentageScale||null,...(input.sourcePrecision===true?{sourcePrecision:true}:{}),...extra};
}
function scaled(p,shift=0){return {...p,scale:p.scale-shift};}
function quantize(p,precision,mode='half-up'){let n=BigInt(p.digits),scale=p.scale;if(scale<0){n*=10n**BigInt(-scale);scale=0;}if(scale<precision)n*=10n**BigInt(precision-scale);else if(scale>precision){const factor=10n**BigInt(scale-precision),remainder=n%factor,q=n/factor;n=q+(remainder*2n>factor||remainder*2n===factor&&(mode==='half-up'||q%2n===1n)?1n:0n);}const digits=String(n).padStart(precision+1,'0');return {integer:precision?digits.slice(0,-precision):digits,fraction:precision?digits.slice(-precision):'',negative:p.negative&&n!==0n};}
function details(value,column={}){
 const p=parse(value);let config;try{config=resolve(column);}catch(error){return {state:'invalid-config',text:'Cấu hình số không hợp lệ',error:error.message};}
 if(p.state!=='valid')return {state:p.state,text:p.state==='invalid'?'Không hợp lệ':'—',config};
 // Unverified precision: keep every supplied digit, including trailing zeroes; never round.
 if(config.sourcePrecision){const number=String(value).trim();return {state:'valid',text:config.unit?(config.unitPosition==='before'?config.unit+' '+number:number+' '+config.unit):number,number,canonical:p.canonical,config:{...config,decimalPlaces:Math.min(20,(number.split('.')[1]||'').replace(/[eE].*$/,'').length),thousandsSeparator:''}};}
 const shown=scaled(p,config.percentageScale==='ratio'?2:0);let places=config.decimalPlaces,excess=false;
 // STD-NUM-001 §7: more digits than the display precision. No approved rounding policy → show every digit, flag it, never round.
 if(config.semantic&&shown.scale>places){excess=true;if(!config.roundingPolicy)places=shown.scale;}
 const q=quantize(shown,places,config.roundingPolicy||'half-up');if(!config.trailingZero)q.fraction=q.fraction.replace(/0+$/,'');const integer=config.thousandsSeparator?q.integer.replace(/\B(?=(\d{3})+(?!\d))/g,config.thousandsSeparator):q.integer,number=(q.negative?'-':'')+integer+(q.fraction?config.decimalSeparator+q.fraction:'');
 const text=config.unit?(config.unitPosition==='before'?config.unit+' '+number:number+(config.semantic&&config.unit==='%'?'':' ')+config.unit):number;
 return {state:'valid',text,number,canonical:p.canonical,config,...(excess?{excessPrecision:true,precisionPolicy:config.roundingPolicy||'unapproved'}:{})};
}
const format=(value,column)=>details(value,column).text;
function compare(a,b){const x=parse(a),y=parse(b);if(x.state!=='valid'||y.state!=='valid')return null;const scale=Math.max(x.scale,y.scale),signed=p=>BigInt(p.digits)*(p.negative?-1n:1n)*10n**BigInt(scale-p.scale),xx=signed(x),yy=signed(y);return xx<yy?-1:xx>yy?1:0;}
function token(value){const p=parse(value);return p.state==='valid'?p.canonical:p.state==='invalid'?'!invalid:'+String(value):'';}
function parseDisplay(value,column){let c;try{c=resolve(column);}catch{return {state:'invalid-config'};}let s=String(value??'').trim();if(c.unit){if(c.unitPosition==='before'&&s.startsWith(c.unit))s=s.slice(c.unit.length).trim();else if(c.unitPosition==='after'&&s.endsWith(c.unit))s=s.slice(0,-c.unit.length).trim();}
 const escape=v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(c.thousandsSeparator&&s.includes(c.thousandsSeparator)){const sep=escape(c.thousandsSeparator),dot=escape(c.decimalSeparator);if(!new RegExp('^[+-]?\\d{1,3}(?:'+sep+'\\d{3})+(?:'+dot+'\\d+)?$').test(s))return {state:'invalid'};s=s.split(c.thousandsSeparator).join('');}if(c.decimalSeparator!=='.')s=s.replace(c.decimalSeparator,'.');return parse(s);}
function excel(value,column){const d=details(value,column),p=parse(value);if(d.state!=='valid')return null;
 // Excel has only15 significant digits. Text preserves values it cannot represent.
 const significant=p.digits.replace(/^0+|0+$/g,'').length||1,n=Number(p.canonical);if(significant>15||!Number.isFinite(n)||n===0&&/[1-9]/.test(p.digits)||n!==0&&Math.abs(n)<2.2250738585072014e-308)return {text:typeof value==='string'?value:p.canonical,precisionFallback:true};
const c={...d.config,decimalPlaces:d.excessPrecision&&!d.config.roundingPolicy?(d.number.split('.')[1]||'').length:d.config.decimalPlaces},quote=s=>'"'+s.replace(/"/g,'""')+'"';let code=(c.thousandsSeparator?'#,##0':'0')+(c.decimalPlaces?'.'+(c.trailingZero?'0':'#').repeat(c.decimalPlaces):'');
 if(c.percentageScale==='ratio'){if(c.unit!=='%')return {text:typeof value==='string'?value:p.canonical,precisionFallback:true};code=c.unitPosition==='before'?'% '+code:code+' %';}else if(c.unit)code=c.unitPosition==='before'?quote(c.unit+' ')+code:code+quote(' '+c.unit);
 return {value:p.canonical,formatCode:code};
}
function aggregate(values,type,options={}){const valid=values.map(raw=>({raw,p:parse(raw)})).filter(x=>x.p.state==='valid');if(!valid.length)return null;
 if(!options.exact&&valid.every(x=>typeof x.raw==='number')){const nums=valid.map(x=>x.raw);return type==='sum'?nums.reduce((a,b)=>a+b,0):type==='avg'?nums.reduce((a,b)=>a+b,0)/nums.length:type==='min'?Math.min(...nums):Math.max(...nums);}
 if(type==='min'||type==='max')return valid.reduce((a,b)=>(compare(a.raw,b.raw)<0)===(type==='min')?a:b).raw;
 const scale=Math.max(...valid.map(x=>x.p.scale));let total=valid.reduce((sum,{p})=>sum+BigInt(p.digits)*(p.negative?-1n:1n)*10n**BigInt(scale-p.scale),0n),resultScale=scale;
 if(type==='avg'){const extra=20;total=total*10n**BigInt(extra)/BigInt(valid.length);resultScale+=extra;}
 const digits=String(total<0n?-total:total).padStart(resultScale+1,'0');return (total<0n?'-':'')+(resultScale?digits.slice(0,-resultScale)+'.'+digits.slice(-resultScale):digits);
}

/* ---------- STD-NUM-001: strict input, validation, decimal arithmetic, display ---------- */
// Strict input: canonical or correctly grouped "1,250.1234"; no exponent, unit, currency, locale guessing or partial parse.
function parseInput(value,column={}){
 if(value==null)return {state:'missing'};const s=String(value).trim();if(!s)return {state:'empty'};
 if(/[eE]/.test(s)||!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d*)?$/.test(s)||!/\d/.test(s)||/^[+-]?\./.test(s)&&!/\.\d/.test(s))return {state:'invalid'};
 const plain=s.replace(/,/g,'');if(/,/.test(s)&&!/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s))return {state:'invalid'};return parse(plain.endsWith('.')?plain.slice(0,-1):plain);}
const messages={invalid:'Nhập số hợp lệ: dấu “,” ngăn hàng nghìn, dấu “.” cho phần thập phân.',precision:p=>p?'Tối đa '+p+' chữ số thập phân. Giá trị không được tự làm tròn.':'Chỉ nhập số nguyên.',negative:'Không cho phép số âm.',required:'Trường này là bắt buộc.'};
// Schema = numberFormat + field limits. Returns {valid, code, message}; missing is only an error when required. Zero is a value.
function validate(value,column={},options={}){
 let c;try{c=resolve(column);}catch(error){return {valid:false,code:'invalid-config',message:error.message};}
 const p=typeof value==='string'&&options.input?parseInput(value,column):parse(value);
 if(p.state==='null'||p.state==='missing'||p.state==='empty')return options.required||column.required?{valid:false,code:'required',message:messages.required}:{valid:true,code:'missing'};
 if(p.state!=='valid')return {valid:false,code:'invalid',message:messages.invalid};
 const limit=(k)=>column[k]??column.numberFormat?.[k]??c[k]??null,allow=column.allowNegative??column.numberFormat?.allowNegative??c.allowNegative??true;
 if(p.scale>c.decimalPlaces)return {valid:false,code:'precision',message:messages.precision(c.decimalPlaces)};
 if(p.negative&&!allow)return {valid:false,code:'negative',message:messages.negative};
 const min=limit('min'),max=limit('max'),cfg={...column,numberFormat:{...(column.numberFormat||{}),unitDisplay:'short'}};
 if(min!=null&&compare(p.canonical,min)<0)return {valid:false,code:'min',message:'Giá trị tối thiểu: '+format(min,cfg)};
 if(max!=null&&compare(p.canonical,max)>0)return {valid:false,code:'max',message:'Giá trị tối đa: '+format(max,cfg)};
 return {valid:true,code:'valid',canonical:p.canonical};}
// Decimal-safe arithmetic on canonical strings (BigInt). Division needs an approved precision and rounding policy.
const big=v=>{const p=parse(v);if(p.state!=='valid')throw Error('Giá trị không phải số hợp lệ: '+String(v));return p;};
const toCanonical=(n,scale)=>{const neg=n<0n,d=String(neg?-n:n).padStart(scale+1,'0');return parse((neg?'-':'')+(scale?d.slice(0,-scale)+'.'+d.slice(-scale):d)).canonical;};
const aligned=(a,b)=>{const x=big(a),y=big(b),s=Math.max(x.scale,y.scale),v=p=>BigInt(p.digits)*(p.negative?-1n:1n)*10n**BigInt(s-p.scale);return [v(x),v(y),s];};
const calc=Object.freeze({
 add:(a,b)=>{const [x,y,s]=aligned(a,b);return toCanonical(x+y,s);},
 sub:(a,b)=>{const [x,y,s]=aligned(a,b);return toCanonical(x-y,s);},
 mul:(a,b)=>{const x=big(a),y=big(b);return toCanonical(BigInt(x.digits)*BigInt(y.digits)*((x.negative!==y.negative)?-1n:1n),x.scale+y.scale);},
 div:(a,b,{precision,roundingPolicy}={})=>{if(!Number.isInteger(precision)||precision<0||!roundingPolicies.has(roundingPolicy))throw Error('Phép chia cần precision và roundingPolicy đã được duyệt');const x=big(a),y=big(b);if(/^0*$/.test(y.digits))throw Error('Không chia cho 0');
  const num=BigInt(x.digits)*10n**BigInt(y.scale+precision),den=BigInt(y.digits)*10n**BigInt(x.scale);let q=num/den;const r2=(num%den)*2n;if(r2>den||r2===den&&(roundingPolicy==='half-up'||q%2n===1n))q++;
  return toCanonical(q*(x.negative!==y.negative?-1n:1n),precision);},
 compare,
 // Null is not zero. missing: 'skip' (default) ignores null/empty; 'strict' makes the total unavailable. Mixed units are never added.
 sum(values,{units,missing='skip'}={}){if(units){const set=new Set(units.filter((u,i)=>parse(values[i]).state==='valid').map(String));if(set.size>1)return {state:'mixed-unit',units:[...set]};}
  let total='0',count=0,skipped=0,invalid=0;for(const v of values){const p=parse(v);if(p.state==='valid'){total=calc.add(total,p.canonical);count++;}else if(p.state==='invalid')invalid++;else skipped++;}
  if(invalid)return {state:'invalid',invalid};if(skipped&&missing==='strict')return {state:'missing',skipped};return count?{state:'valid',value:total,count,skipped}:{state:'empty',skipped};}});
// NumberDisplay: one read-only renderer for detail, dashboard and total rows. Right aligned, tabular numerals, raw value in the title.
function displayHTML(value,column={},{emptyText='—',align='right'}={}){const d=details(value,column),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const text=d.state==='valid'?d.text:d.state==='invalid'||d.state==='invalid-config'?d.text:emptyText,raw=d.state==='valid'?d.canonical:value==null?'':String(value);
 const title=d.state==='invalid-config'?d.error:d.excessPrecision?raw+' · Nhiều chữ số hơn quy chuẩn hiển thị '+d.config.decimalPlaces+'; chưa có quy tắc làm tròn được duyệt':raw;
 return `<span class="sevago-number" data-number-state="${d.state}" data-align="${esc(align)}"${d.excessPrecision?' data-number-precision="excess"':''} data-raw="${esc(raw)}" title="${esc(title)}">${esc(text)}</span>`;}
function display(value,column,options={}){const doc=options.document||document,t=doc.createElement('template');t.innerHTML=displayHTML(value,column,options);return t.content.firstElementChild;}
// Homogeneous column: the unit goes to the header ("Tổng TL (L)") and is not repeated in each cell.
function column(def){const c=resolve(def);if(!def.unitInHeader&&!def.numberFormat?.unitInHeader)return def;const label=def.label+(c.unit?' ('+c.unit+')':'');return {...def,label,numberFormat:{...(def.numberFormat||{}),unitDisplay:'none',unitInHeader:undefined},unitInHeader:undefined};}
const schema=(column={})=>{const c=resolve(column);return {...c,min:column.min??c.min??null,max:column.max??c.max??null,allowNegative:column.allowNegative??c.allowNegative??true,step:column.step??c.step??(c.decimalPlaces?'0.'+'0'.repeat(c.decimalPlaces-1)+'1':'1')};};
const wrap=numberFormat=>(v,extra={})=>format(v,{numberFormat:{...numberFormat,...extra}});
for(const p of Object.values(presets)){if(p.range)Object.freeze(p.range);Object.freeze(p);}
window.SEVAGO_NUMBER=Object.freeze({version:'2.0',standard:'STD-NUM-001',presets,standardPresets:Object.freeze(Object.keys(STD)),units,semantics,resolve,parse,parseInput,validate,schema,format,formatNumber:format,formatGoldWeight:wrap({semanticType:'goldWeight'}),formatGoldPurity:(v,extra={})=>format(v,{numberFormat:{semanticType:'goldPurity',percentageScale:'percent',...extra}}),formatCurrency:wrap({semanticType:'currencyVND'}),details,display,displayHTML,column,calc,calculateDecimal:(op,a,b,o)=>calc[op](a,b,o),compare,token,parseDisplay,excel,aggregate,isNumeric:column=>numericTypes.has(column?.type)});
})();
