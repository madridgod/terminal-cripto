/* ---------- Importar lista ----------
   Acepta el formato de TradingView (NASDAQ:AAPL,BINANCE:BTCUSDT,###Sección) o símbolos sueltos. */
const CRYPTO=new Set('BINANCE BINANCEUS BYBIT COINBASE KRAKEN BITSTAMP OKX KUCOIN CRYPTO BITGET GATEIO GATE MEXC HTX HUOBI GEMINI BITFINEX CRYPTOCOM POLONIEX BINGX PHEMEX'.split(' '));
function matcher(list){
  const coins=list.filter(x=>x.kind==='crypto'),ids=new Set(coins.map(x=>x.s)),base=new Map(),share=new Map(),q=x=>['USDT','USDC','USD','EUR'].indexOf(x.q);
  for(const x of coins){const o=base.get(x.b);if(q(x)>=0&&(!o||q(x)<q(o)))base.set(x.b,x)}
  for(const x of list)if(x.kind!=='crypto'&&!share.has(x.b))share.set(x.b,x);
  return raw=>{
    if(ids.has(raw)||isT(raw)&&okSym(raw))return{id:raw};
    const up=raw.toUpperCase(),i=up.lastIndexOf(':'),ex=i<0?'':up.slice(0,i),sym=up.slice(i+1).replace(/\.P$/,'').replace(/[\/_-]/g,'');
    if(!sym)return null;
    const token=okSym(raw)&&/^K:/.test(raw)?raw:sym,now=okSym(token)?modern(token):token;
    if((!ex||ex==='K'||CRYPTO.has(ex))&&now!==token)return{id:now,alt:true};
    const coin=()=>{if(ids.has(sym))return{id:sym};const m=/^(.+?)(USDT|USDC|USD|EUR|PERP)$/.exec(sym),x=m&&base.get(m[1]);return x?{id:x.s,alt:true}:null};
    if(ex)return CRYPTO.has(ex)&&coin()||tvId(raw);  // Se respeta la bolsa: el mismo ticker puede ser otra empresa.
    if(Object.hasOwn(TVSWAP,sym))return tvId(sym);
    return ids.has(sym)?{id:sym}:share.has(sym)?{id:share.get(sym).s}:coin()||(base.has(sym)?{id:base.get(sym).s}:/^[A-Z0-9.]{1,6}$/.test(raw)?tvId(raw):null)}}
function tokens(text){
  const out=[];for(const t of text.replace(/^\uFEFF/,'').split(/[\n\r,;\t]+/)){const v=t.trim().replace(/^["']|["']$/g,'');
    if(v&&!v.startsWith('###')&&!/^[\d.%+-]+$/.test(v)&&!out.includes(v))out.push(v)}
  return out}
const imp=$('imp'),MAXLIST=600;let impSeek=0;
const impSay=t=>{$('impMsg').textContent=t};
async function preview(){
  const my=++impSeek,all=tokens($('impText').value),box=$('impList');box.replaceChildren();$('impAdd').disabled=true;$('impMiss').textContent='';
  if(!all.length){impSay('');return}
  impSay('Buscando…');let list;try{list=await symbols()}catch{if(my===impSeek)impSay('No se ha podido cargar la lista de símbolos. Inténtalo de nuevo.');return}
  if(my!==impSeek)return;
  const find=matcher(list),by=new Map(list.map(x=>[x.s,x])),seen=new Set(),miss=[];
  for(const t of all.slice(0,1000)){const r=find(t);if(!r){miss.push(t);continue}if(seen.has(r.id))continue;seen.add(r.id);
    const x=by.get(r.id),l=document.createElement('label'),c=document.createElement('input'),a=document.createElement('span'),b=document.createElement('small');
    c.type='checkbox';c.checked=true;c.value=r.id;c.onchange=count;a.textContent=label(r.id)+(x?.name?' · '+x.name:'');
    b.textContent=r.alt?'en lugar de '+t:st.watch.includes(r.id)?'Ya en tu lista':asset(r.id)?.src||x?.src||'';l.append(c,a,b);box.append(l)}
  if(miss.length)$('impMiss').textContent=`No disponibles (${miss.length}): ${miss.slice(0,40).join(', ')}${miss.length>40?'…':''}`;
  count()}
const chosen=()=>[...$('impList').querySelectorAll('input:checked')].map(c=>c.value);
function count(){const n=chosen().length,t=$('impList').children.length;$('impAdd').disabled=!n;$('impAdd').textContent=n?'Añadir '+n:'Añadir';
  impSay(t?plural(t,'símbolo encontrado','símbolos encontrados')+'. Desmarca los que no quieras.':'No se ha encontrado ninguno de esos símbolos.')}
$('impOpen').onclick=()=>{setTool(null);$('impText').value='';$('impSwap').checked=false;preview();imp.showModal()};
$('impClose').onclick=()=>imp.close();imp.onclick=e=>{if(e.target===imp)imp.close()};
let impTimer=0;$('impText').oninput=()=>{clearTimeout(impTimer);impTimer=setTimeout(preview,250)};
$('impPick').onclick=()=>$('impFile').click();
$('impFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  if(f.size>1e6){impSay('Ese archivo es demasiado grande para ser una lista.');return}
  $('impText').value=await f.text();preview()};
$('impAdd').onclick=()=>{const add=chosen();if(!add.length)return;
  const next=[...new Set([...add,...($('impSwap').checked?[]:st.watch)])];
  if(next.length>MAXLIST){impSay(`La lista admite ${MAXLIST} símbolos y quedarían ${next.length}. Desmarca algunos.`);return}
  st.watch=next;imp.close();st.symbol=add[0];load();loadTickers();document.querySelector('aside').scrollTo(0,0)};

// Enlace con la lista incluida: #lista=NASDAQ:AAPL,BINANCE:BTCUSDT. Solo rellena el cuadro; nada se añade sin confirmar.
if(location.hash.startsWith('#lista=')){let l='';try{l=decodeURIComponent(location.hash.slice(7))}catch{}
  history.replaceState(null,'',location.pathname+location.search);if(l){$('impOpen').click();$('impText').value=l;preview()}}
