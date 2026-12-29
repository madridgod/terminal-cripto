/* ---------- Precios de bolsa ----------
   TradingView no entrega los números, así que lo que no es cripto muestra su precio en un panel suyo, por grupos.
   Al pulsar un nombre el panel abre esta misma página con ?tvwidgetsymbol= en otra pestaña. */
const PSIZE=30,PKEY='mi-terminal-precios',phone=matchMedia('(max-width:760px)');
let pg=0,pSym='',pKey='',pOpen=!phone.matches;
try{if(localStorage.getItem(PKEY)==='no')pOpen=false}catch{}
function showPrices(){
  const all=st.watch.filter(isT),i=all.indexOf(st.symbol),pages=Math.ceil(all.length/PSIZE),on=pOpen&&all.length>0;
  if(i>=0&&st.symbol!==pSym)pg=Math.floor(i/PSIZE);  // Sigue al símbolo abierto.
  pSym=st.symbol;pg=Math.max(0,Math.min(pg,pages-1));
  $('prOpen').hidden=!all.length;$('prOpen').setAttribute('aria-pressed',on);$('prices').hidden=!on;
  $('prNav').hidden=pages<2;$('prPage').textContent=pg+1+' de '+pages;$('prPrev').disabled=!pg;$('prNext').disabled=pg>=pages-1;
  const part=on?all.slice(pg*PSIZE,(pg+1)*PSIZE):[],key=part.join();if(key===pKey)return;pKey=key;
  if(!on){$('prFrame').replaceChildren();return}
  const f=document.createElement('iframe');f.title='Precios de TradingView';
  f.src='https://www.tradingview-widget.com/embed-widget/market-overview/?locale=es#'+encodeURIComponent(JSON.stringify({width:'100%',height:'100%',colorTheme:'dark',isTransparent:false,backgroundColor:css('--panel'),
    showChart:false,showSymbolLogo:false,showFloatingTooltip:false,...(location.protocol==='https:'?{largeChartUrl:location.origin+location.pathname}:{}),
    tabs:[{title:'Tu lista',symbols:part.map(id=>{const n=TVLIST.get(id)?.name;return n?{s:id.slice(2),d:n}:{s:id.slice(2)}})}]}));
  // Si carga mientras arranca la página, a veces ocupa solo la mitad de su alto: se espera, y después se le hace recalcular.
  const size=v=>()=>{f.style.height=v};f.onload=()=>{setTimeout(size('150%'),1500);setTimeout(size(''),2300)};
  const put=()=>{if(pKey===key)$('prFrame').replaceChildren(f)},wait=1500-performance.now();if(wait>0){$('prFrame').replaceChildren();setTimeout(put,wait)}else put()}
function openPrices(on){pOpen=on;if(!phone.matches)try{localStorage.setItem(PKEY,on?'si':'no')}catch{}showPrices()}
$('prOpen').onclick=()=>openPrices(!pOpen);$('prClose').onclick=()=>openPrices(false);
$('prPrev').onclick=()=>{pg--;showPrices()};$('prNext').onclick=()=>{pg++;showPrices()};
phone.onchange=()=>{let v='';try{v=localStorage.getItem(PKEY)}catch{}pOpen=!phone.matches&&v!=='no';showPrices()};
// Solo abre el gráfico: un enlace no puede cambiar la lista.
{const u=new URL(location.href),s=u.searchParams.get('tvwidgetsymbol');
  if(s!==null){u.searchParams.delete('tvwidgetsymbol');try{history.replaceState(null,'',u)}catch{}const id='T:'+s.toUpperCase();if(okSym(id))st.symbol=id}}
