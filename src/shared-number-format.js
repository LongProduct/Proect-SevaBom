/* One number presentation system. No formatted value is written back to records. */
(()=>{
'use strict';
const presets=Object.freeze({INTEGER:{decimalPlaces:0},WEIGHT:{decimalPlaces:4},PURE_GOLD:{decimalPlaces:4},WEIGHT_LOSS:{decimalPlaces:4},WEIGHT_RECOVERY:{decimalPlaces:4},PURITY:{range:[2,4]},KARAT:{catalog:true},LOSS_RATE:{decimalPlaces:4,percentage:true,unit:'%'},PERCENTAGE:{decimalPlaces:2,percentage:true,unit:'%'},UNIT_PRICE_VND:{range:[0,4],unit:'₫'},CURRENCY_VND:{decimalPlaces:0,unit:'₫'},CURRENCY_USD:{decimalPlaces:2,unit:'$',unitPosition:'before'},DIMENSION:{range:[2,4]},CARAT:{decimalPlaces:4}});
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
 const input=column.numberFormat??column,provided=column.numberFormat!=null||input.preset!=null||input.decimalPlaces!=null||input.thousandsSeparator!=null||input.sourcePrecision===true;
 const preset=input.preset,p=presets[preset];if(preset&&!p)throw Error('Preset không hợp lệ: '+preset);
 let decimalPlaces=input.decimalPlaces??p?.decimalPlaces??2;
 if((p?.range||p?.catalog)&&input.decimalPlaces==null)throw Error(preset+' cần decimalPlaces cụ thể từ Column Schema');
 if(p?.decimalPlaces!=null&&input.decimalPlaces!=null&&decimalPlaces!==p.decimalPlaces)throw Error(preset+' dùng '+p.decimalPlaces+' decimal places; chọn Custom Number để thử precision khác');
 if(!Number.isInteger(decimalPlaces)||decimalPlaces<0||decimalPlaces>20||p?.range&&(decimalPlaces<p.range[0]||decimalPlaces>p.range[1]))throw Error('Precision không hợp lệ');
 const percentageScale=p?.percentage||!preset&&input.unit==='%'?input.percentageScale:null;if(p?.percentage&&!['ratio','percent'].includes(percentageScale))throw Error(preset+' cần percentageScale: ratio hoặc percent');
 const thousandsSeparator=input.thousandsSeparator??',',decimalSeparator=input.decimalSeparator??'.';
 if(!['',','].includes(thousandsSeparator)||decimalSeparator!=='.'||thousandsSeparator&&thousandsSeparator===decimalSeparator)throw Error('Separator không hợp lệ');
 if(input.trailingZero!=null&&typeof input.trailingZero!=='boolean')throw Error('Trailing Zero phải là boolean');
 const unit=String(input.unit??column.unit??p?.unit??(column.type==='currency'?'₫':'')),unitPosition=input.unitPosition??p?.unitPosition??'after';if(!['before','after'].includes(unitPosition))throw Error('Unit Position không hợp lệ');
 return {preset:preset||null,decimalPlaces,thousandsSeparator,decimalSeparator,trailingZero:input.trailingZero??Boolean(provided),unit,unitPosition,percentageScale:percentageScale||null,...(input.sourcePrecision===true?{sourcePrecision:true}:{})};
}
function scaled(p,shift=0){return {...p,scale:p.scale-shift};}
function quantize(p,precision){let n=BigInt(p.digits),scale=p.scale;if(scale<0){n*=10n**BigInt(-scale);scale=0;}if(scale<precision)n*=10n**BigInt(precision-scale);else if(scale>precision){const factor=10n**BigInt(scale-precision),remainder=n%factor;n=n/factor+(remainder*2n>=factor?1n:0n);}const digits=String(n).padStart(precision+1,'0');return {integer:precision?digits.slice(0,-precision):digits,fraction:precision?digits.slice(-precision):'',negative:p.negative&&n!==0n};}
function details(value,column={}){
 const p=parse(value);let config;try{config=resolve(column);}catch(error){return {state:'invalid-config',text:'Cấu hình số không hợp lệ',error:error.message};}
 if(p.state!=='valid')return {state:p.state,text:p.state==='invalid'?'Không hợp lệ':'—',config};
 // Unverified precision: keep every supplied digit, including trailing zeroes; never round.
 if(config.sourcePrecision){const number=String(value).trim();return {state:'valid',text:config.unit?(config.unitPosition==='before'?config.unit+' '+number:number+' '+config.unit):number,number,canonical:p.canonical,config:{...config,decimalPlaces:Math.min(20,(number.split('.')[1]||'').replace(/[eE].*$/,'').length),thousandsSeparator:''}};}
 const q=quantize(scaled(p,config.percentageScale==='ratio'?2:0),config.decimalPlaces);if(!config.trailingZero)q.fraction=q.fraction.replace(/0+$/,'');const integer=config.thousandsSeparator?q.integer.replace(/\B(?=(\d{3})+(?!\d))/g,config.thousandsSeparator):q.integer,number=(q.negative?'-':'')+integer+(q.fraction?config.decimalSeparator+q.fraction:'');
 const text=config.unit?(config.unitPosition==='before'?config.unit+' '+number:number+' '+config.unit):number;
 return {state:'valid',text,number,canonical:p.canonical,config};
}
const format=(value,column)=>details(value,column).text;
function compare(a,b){const x=parse(a),y=parse(b);if(x.state!=='valid'||y.state!=='valid')return null;const scale=Math.max(x.scale,y.scale),signed=p=>BigInt(p.digits)*(p.negative?-1n:1n)*10n**BigInt(scale-p.scale),xx=signed(x),yy=signed(y);return xx<yy?-1:xx>yy?1:0;}
function token(value){const p=parse(value);return p.state==='valid'?p.canonical:p.state==='invalid'?'!invalid:'+String(value):'';}
function parseDisplay(value,column){let c;try{c=resolve(column);}catch{return {state:'invalid-config'};}let s=String(value??'').trim();if(c.unit){if(c.unitPosition==='before'&&s.startsWith(c.unit))s=s.slice(c.unit.length).trim();else if(c.unitPosition==='after'&&s.endsWith(c.unit))s=s.slice(0,-c.unit.length).trim();}
 const escape=v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(c.thousandsSeparator&&s.includes(c.thousandsSeparator)){const sep=escape(c.thousandsSeparator),dot=escape(c.decimalSeparator);if(!new RegExp('^[+-]?\\d{1,3}(?:'+sep+'\\d{3})+(?:'+dot+'\\d+)?$').test(s))return {state:'invalid'};s=s.split(c.thousandsSeparator).join('');}if(c.decimalSeparator!=='.')s=s.replace(c.decimalSeparator,'.');return parse(s);}
function excel(value,column){const d=details(value,column),p=parse(value);if(d.state!=='valid')return null;
 // Excel has only15 significant digits. Text preserves values it cannot represent.
 const significant=p.digits.replace(/^0+|0+$/g,'').length||1,n=Number(p.canonical);if(significant>15||!Number.isFinite(n)||n===0&&/[1-9]/.test(p.digits)||n!==0&&Math.abs(n)<2.2250738585072014e-308)return {text:typeof value==='string'?value:p.canonical,precisionFallback:true};
 const c=d.config,quote=s=>'"'+s.replace(/"/g,'""')+'"';let code=(c.thousandsSeparator?'#,##0':'0')+(c.decimalPlaces?'.'+(c.trailingZero?'0':'#').repeat(c.decimalPlaces):'');
 if(c.percentageScale==='ratio'){if(c.unit!=='%')return {text:typeof value==='string'?value:p.canonical,precisionFallback:true};code=c.unitPosition==='before'?'% '+code:code+' %';}else if(c.unit)code=c.unitPosition==='before'?quote(c.unit+' ')+code:code+quote(' '+c.unit);
 return {value:p.canonical,formatCode:code};
}
function aggregate(values,type){const valid=values.map(raw=>({raw,p:parse(raw)})).filter(x=>x.p.state==='valid');if(!valid.length)return null;
 if(valid.every(x=>typeof x.raw==='number')){const nums=valid.map(x=>x.raw);return type==='sum'?nums.reduce((a,b)=>a+b,0):type==='avg'?nums.reduce((a,b)=>a+b,0)/nums.length:type==='min'?Math.min(...nums):Math.max(...nums);}
 if(type==='min'||type==='max')return valid.reduce((a,b)=>(compare(a.raw,b.raw)<0)===(type==='min')?a:b).raw;
 const scale=Math.max(...valid.map(x=>x.p.scale));let total=valid.reduce((sum,{p})=>sum+BigInt(p.digits)*(p.negative?-1n:1n)*10n**BigInt(scale-p.scale),0n),resultScale=scale;
 if(type==='avg'){const extra=20;total=total*10n**BigInt(extra)/BigInt(valid.length);resultScale+=extra;}
 const digits=String(total<0n?-total:total).padStart(resultScale+1,'0');return (total<0n?'-':'')+(resultScale?digits.slice(0,-resultScale)+'.'+digits.slice(-resultScale):digits);
}
for(const p of Object.values(presets)){if(p.range)Object.freeze(p.range);Object.freeze(p);}
window.SEVAGO_NUMBER=Object.freeze({presets,resolve,parse,format,details,compare,token,parseDisplay,excel,aggregate,isNumeric:column=>numericTypes.has(column?.type)});
})();
