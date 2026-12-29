/* ---------- Indicadores: reciben números y devuelven null donde aún no hay valor ---------- */
function sma(v,n){let s=0;return v.map((x,i)=>{s+=x;if(i>=n)s-=v[i-n];return i>=n-1?s/n:null})}
function ema(v,n){
  const out=Array(v.length).fill(null),k=2/(n+1);let start=v.findIndex(x=>x!==null),e=0;
  if(start<0||v.length<start+n)return out;
  for(let i=start;i<start+n;i++)e+=v[i]/n;
  out[start+n-1]=e;
  for(let i=start+n;i<v.length;i++)out[i]=e=v[i]*k+e*(1-k);
  return out}
function bollinger(v,n=20,m=2){
  const mid=sma(v,n),up=[],lo=[];
  mid.forEach((a,i)=>{if(a===null){up.push(null);lo.push(null);return}
    let s=0;for(let j=i-n+1;j<=i;j++)s+=(v[j]-a)**2;
    const d=m*Math.sqrt(s/n);up.push(a+d);lo.push(a-d)});
  return{mid,up,lo}}
function rsi(v,n=14){
  const out=Array(v.length).fill(null);if(v.length<=n)return out;let g=0,l=0;
  const val=()=>l===0?(g===0?50:100):100-100/(1+g/l);
  for(let i=1;i<v.length;i++){const d=v[i]-v[i-1],a=Math.max(d,0),b=Math.max(-d,0);
    if(i<=n){g+=a/n;l+=b/n}else{g=(g*(n-1)+a)/n;l=(l*(n-1)+b)/n}
    if(i>=n)out[i]=val()}
  return out}
function macd(v,fast=12,slow=26,sig=9){
  const a=ema(v,fast),b=ema(v,slow),line=a.map((x,i)=>x===null||b[i]===null?null:x-b[i]),signal=ema(line,sig);
  return{line,signal,hist:line.map((x,i)=>signal[i]===null?null:x-signal[i])}}


const line=(key,label,color,w,extra={})=>({key,label,color,type:L.LineSeries,opt:{color,lineWidth:w,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,...extra}});
const osc={priceFormat:{type:'price',precision:2,minMove:.01},lastValueVisible:true};
// p: [nombre, valor inicial, mínimo, máximo, paso]. c: [nombre, color inicial].
const PERIOD=n=>['Periodo',n,2,500,1];
const TYPES={
  ema:{name:'EMA',p:[PERIOD(20)],c:[['Color','#e8b04a']],suggest:[20,50,100,200,9],lines:s=>[line('v','EMA '+s.p[0],s.c[0],s.w)],calc:(v,[n])=>({v:ema(v,n)})},
  sma:{name:'SMA',p:[PERIOD(200)],c:[['Color','#c58be0']],suggest:[200,50,100,20,9],lines:s=>[line('v','SMA '+s.p[0],s.c[0],s.w)],calc:(v,[n])=>({v:sma(v,n)})},
  bb:{name:'Bollinger',p:[PERIOD(20),['Desviación',2,.1,10,.1]],c:[['Color','#8fa3b5']],lines:s=>{const n=tag(s,'BB');return[line('up',n+' sup',s.c[0],s.w),line('mid',n+' med',s.c[0],s.w,{lineStyle:2}),line('lo',n+' inf',s.c[0],s.w)]},calc:(v,[n,m])=>bollinger(v,n,m)},
  rsi:{name:'RSI',pane:true,p:[PERIOD(14),['Nivel bajo',30,0,100,1],['Nivel alto',70,0,100,1]],c:[['Color','#c58be0']],suggest:[14,7,21],levels:s=>s.p.slice(1),lines:s=>[line('v','RSI '+s.p[0],s.c[0],s.w,osc)],calc:(v,[n])=>({v:rsi(v,n)})},
  macd:{name:'MACD',pane:true,p:[['Rápida',12,2,500,1],['Lenta',26,2,500,1],['Señal',9,2,500,1]],c:[['MACD','#5aa9e6'],['Señal','#e8b04a']],
    lines:s=>[{key:'hist',label:tag(s,'MACD')+' Hist',type:L.HistogramSeries,opt:{priceLineVisible:false,lastValueVisible:false}},line('line',tag(s,'MACD'),s.c[0],s.w),line('signal','Señal',s.c[1],s.w)],calc:(v,p)=>macd(v,...p)}};
const INDW=[[1,'Fina'],[1.5,'Normal'],[2.5,'Gruesa'],[4,'Muy gruesa']],MAXIND=20;
// Los ajustes solo se escriben en el nombre si no son los habituales.
const tag=(s,n)=>{const d=TYPES[s.type].p;return n+(s.p.some((x,i)=>x!==d[i][1])?' '+s.p.map(x=>String(x).replace('.',',')).join('/'):'')};
const studyName=s=>s.type==='ema'||s.type==='sma'?TYPES[s.type].name+' '+s.p[0]:s.type==='rsi'?'RSI'+(s.p[0]===14?'':' '+s.p[0]):tag(s,TYPES[s.type].name);
const study=(type,o={})=>({type,on:true,p:TYPES[type].p.map(x=>x[1]),c:TYPES[type].c.map(x=>x[1]),w:1.5,...o});
function param([,,min,max,step],v){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)return null;
  return step===1?(Number.isInteger(v)?v:null):Math.round(v*10)/10}
function cleanStudy(s){
  if(!s||typeof s!=='object'||!Object.hasOwn(TYPES,s.type))return null;const d=TYPES[s.type];
  return study(s.type,{on:s.on!==false,p:d.p.map((x,i)=>param(x,s.p?.[i])??x[1]),c:d.c.map((x,i)=>/^#[0-9a-f]{6}$/i.test(s.c?.[i])?s.c[i]:x[1]),w:INDW.some(x=>x[0]===s.w)?s.w:1.5})}
// Formato anterior: una lista con los activos de seis indicadores fijos.
function oldStudies(on){return[['ema20','ema'],['ema50','ema',{p:[50],c:['#5aa9e6']}],['sma200','sma'],['bb','bb'],['rsi','rsi'],['macd','macd']].map(([id,type,o])=>study(type,{...o,on:on.includes(id)}))}
// Una sola EMA 200 blanca, como en TradingView; EMA 20, EMA 50 y RSI quedan ocultos y el resto no cambia.
function whiteEma(list){
  const is=(s,t,n)=>s.type===t&&s.p[0]===n;
  for(const s of list)if(is(s,'ema',20)||is(s,'ema',50)||s.type==='rsi')s.on=false;
  const e=list.find(s=>is(s,'ema',200)),v={on:true,p:[200],c:['#ffffff']};if(e)Object.assign(e,v);else if(list.length<MAXIND)list.unshift(study('ema',v));
  return list}

/* Botones de la cabecera */
function paintChips(){
  const open=document.createElement('button');open.id='indOpen';open.textContent='Indicadores';open.title='Añadir y ajustar indicadores';open.onclick=openInds;
  $('inds').replaceChildren(open,...st.studies.map(s=>{const b=document.createElement('button');b.textContent=studyName(s);b.setAttribute('aria-pressed',s.on);
    b.onclick=()=>{s.on=!s.on;b.setAttribute('aria-pressed',s.on);save();buildInds()};return b}))}

/* Ventana de ajustes: los cambios se ven al momento */
const indi=$('indi'),el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
function openInds(){setTool(null);paintInds();indi.showModal();indi.scrollTop=0}
function paintInds(){
  $('indMsg').textContent=st.studies.length>=MAXIND?'Has llegado al máximo de '+MAXIND+' indicadores.':st.studies.length?'':'No tienes indicadores. Añade uno con los botones de arriba.';
  $('indAdd').querySelectorAll('button').forEach(b=>b.disabled=st.studies.length>=MAXIND);
  $('indList').replaceChildren(...st.studies.map(row))}
function row(s){
  const d=TYPES[s.type],name=el('span'),on=el('input',{type:'checkbox',checked:s.on}),del=el('button',{textContent:'Quitar'}),opts=el('div',{className:'opts'}),box=el('fieldset',{},el('div',{className:'head'},el('label',{},on,name),del),opts);
  const title=()=>{const n=studyName(s);name.textContent=n;box.setAttribute('aria-label',n);del.setAttribute('aria-label','Quitar '+n);opts.classList.toggle('off',!s.on)};title();
  const done=()=>{title();save();paintChips();restyle(s)};
  on.onchange=()=>{s.on=on.checked;title();save();paintChips();buildInds()};
  del.onclick=()=>{const i=st.studies.indexOf(s);st.studies.splice(i,1);save();paintChips();buildInds();paintInds();
    ($('indList').children[Math.min(i,st.studies.length-1)]?.querySelector('input')||$('indClose')).focus()};
  d.p.forEach((x,i)=>{const [label,,min,max,step]=x,n=el('input',{type:'number',min,max,step,value:s.p[i],title:`Entre ${String(min).replace('.',',')} y ${max}`});n.inputMode=step===1?'numeric':'decimal';
    n.oninput=()=>{const v=param(x,n.value===''?NaN:+n.value);n.setAttribute('aria-invalid',v===null);if(v!==null&&v!==s.p[i]){s.p[i]=v;done()}};
    n.onblur=()=>{n.value=s.p[i];n.removeAttribute('aria-invalid')};opts.append(el('label',{},label,n))});
  d.c.forEach(([label],i)=>{const c=el('input',{type:'color',value:s.c[i]});c.oninput=()=>{s.c[i]=c.value;done()};opts.append(el('label',{},d.c.length>1?'Color '+label:label,c))});
  const w=el('select',{},...INDW.map(([v,n])=>el('option',{value:v,textContent:n,selected:v===s.w})));w.onchange=()=>{s.w=+w.value;done()};opts.append(el('label',{},'Grosor',w));
  return box}
for(const type in TYPES)$('indAdd').append(el('button',{textContent:'+ '+TYPES[type].name,onclick:()=>{
  const d=TYPES[type],s=study(type),same=st.studies.filter(x=>x.type===type),used=st.studies.flatMap(x=>x.c);
  const n=d.suggest?.find(v=>!same.some(x=>x.p[0]===v));if(n)s.p[0]=n;
  if(same.length||used.includes(s.c[0]))s.c[0]=COLORS.map(c=>c[0]).find(c=>!used.includes(c))||s.c[0];
  st.studies.push(s);save();paintChips();buildInds();paintInds();const last=$('indList').lastElementChild;last.querySelector('input').focus({preventScroll:true});last.scrollIntoView({block:'nearest'})}}));
$('indClose').onclick=()=>indi.close();indi.onclick=e=>{if(e.target===indi)indi.close()};
