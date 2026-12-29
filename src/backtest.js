/* ---------- Backtesting ----------
   Solo compras (sin cortos), con todo el capital. La señal se decide al cierre de una vela
   y se ejecuta en la apertura de la siguiente, para no usar información del futuro. */
const crossUp=(a,b,i)=>i>0&&a[i-1]!=null&&b[i-1]!=null&&a[i-1]<=b[i-1]&&a[i]>b[i];
const flat=(v,n)=>Array(v.length).fill(n);
// run devuelve [compra(i), venta(i)]. need: velas previas que necesita.
const STRATS={
  ma:{name:'Cruce de medias',p:[['Rápida',20,2,500,1],['Lenta',50,2,500,1]],kind:true,need:p=>Math.max(...p),bad:p=>p[0]>=p[1]&&'La media rápida debe ser menor que la lenta.',
    text:'Compra cuando la media rápida cruza por encima de la lenta y vende cuando cruza por debajo.',
    run:(v,p,k)=>{const f=k==='sma'?sma:ema,a=f(v,p[0]),b=f(v,p[1]);return[i=>crossUp(a,b,i),i=>crossUp(b,a,i)]}},
  rsi:{name:'RSI',p:[['Periodo',14,2,500,1],['Nivel bajo',30,1,99,1],['Nivel alto',70,1,99,1]],need:p=>p[0]+1,bad:p=>p[1]>=p[2]&&'El nivel bajo debe ser menor que el alto.',
    text:'Compra cuando el RSI vuelve a subir por encima del nivel bajo y vende cuando vuelve a bajar del nivel alto.',
    run:(v,p)=>{const r=rsi(v,p[0]),lo=flat(v,p[1]),hi=flat(v,p[2]);return[i=>crossUp(r,lo,i),i=>crossUp(hi,r,i)]}},
  bb:{name:'Bollinger',p:[['Periodo',20,2,500,1],['Desviación',2,.1,10,.1]],need:p=>p[0],
    text:'Compra cuando el precio vuelve a entrar por la banda inferior y vende cuando cruza la superior.',
    run:(v,p)=>{const b=bollinger(v,p[0],p[1]);return[i=>crossUp(v,b.lo,i),i=>crossUp(v,b.up,i)]}},
  macd:{name:'MACD',p:[['Rápida',12,2,500,1],['Lenta',26,2,500,1],['Señal',9,2,500,1]],need:p=>p[1]+p[2],bad:p=>p[0]>=p[1]&&'La media rápida debe ser menor que la lenta.',
    text:'Compra cuando el MACD cruza por encima de su señal y vende cuando cruza por debajo.',
    run:(v,p)=>{const m=macd(v,...p);return[i=>crossUp(m.line,m.signal,i),i=>crossUp(m.signal,m.line,i)]}}};
const COSTS=[['Capital inicial',1000,1,1e9,.01],['Comisión %',.1,0,5,.001],['Deslizamiento %',.05,0,5,.001]];
// Porcentajes sobre el precio de compra; 0 los desactiva.
const RISK=[['Stop loss % (0 = sin)',0,0,99,.01],['Objetivo % (0 = sin)',0,0,10000,.01]];
const RANGES={'90':'3 meses','365':'1 año','1095':'3 años','0':'Todo'},WARM=1000;

function simulate(b,[buy,sell],start,[cap,feeP,slipP],[stopP,goalP]=[0,0]){
  const fee=feeP/100,slip=slipP/100,n=b.length,eq=[],hold=[],trades=[];
  let cash=cap,qty=0,open=null,paid=0,held=0,peak=cap,dd=0,hpeak=cap,hdd=0,both=0;
  const hq=cap*(1-fee)/(b[start].open*(1+slip)),out=(q,price)=>q*price*(1-slip)*(1-fee);
  const close=(price,time,why,s=slip)=>{const v=qty*price*(1-s)*(1-fee);paid+=qty*price*(1-s)*fee;trades.push({...open,exit:price*(1-s),end:time,pct:(v/open.cost-1)*100,gain:v-open.cost,why,live:why==='Abierta'});return v};
  // Dentro de una vela no se sabe qué pasó antes: si toca stop y objetivo, cuenta el stop. Un salto de apertura se paga a ese precio.
  const risk=x=>{const stop=stopP?open.entry*(1-stopP/100):-Infinity,goal=goalP?open.entry*(1+goalP/100):Infinity;
    if(x.open<=stop)return[x.open,'Stop'];if(x.open>=goal)return[x.open,'Objetivo',0];
    if(x.low<=stop){if(x.high>=goal)both++;return[stop,'Stop']}
    return x.high>=goal?[goal,'Objetivo',0]:null};
  for(let i=start;i<n;i++){const x=b[i];
    if(!qty&&buy(i-1)){const price=x.open*(1+slip);open={time:x.time,entry:price,cost:cash};paid+=cash*fee;qty=cash*(1-fee)/price;cash=0}
    else if(qty&&sell(i-1)){cash=close(x.open,x.time,'Señal');qty=0}
    if(qty){held++;const r=(stopP||goalP)&&risk(x);if(r){cash=close(r[0],x.time,r[1],r[2]);qty=0}}
    const last=i===n-1;
    // Al final se valora como si se vendiera, para comparar en igualdad.
    if(last&&qty){eq.push(close(x.close,x.time,'Abierta'))}else eq.push(qty?qty*x.close:cash);
    hold.push(last?out(hq,x.close):hq*x.close);
    const e=eq.at(-1),h=hold.at(-1);peak=Math.max(peak,e);dd=Math.max(dd,1-e/peak);hpeak=Math.max(hpeak,h);hdd=Math.max(hdd,1-h/hpeak)}
  const wins=trades.filter(t=>t.gain>0),sum=l=>l.reduce((s,t)=>s+t.gain,0),lost=-sum(trades.filter(t=>t.gain<=0)),mid=eq[Math.floor(eq.length/2)];
  return{eq,hold,trades,both,paid,start,final:eq.at(-1),ret:(eq.at(-1)/cap-1)*100,holdRet:(hold.at(-1)/cap-1)*100,dd:dd*100,holdDd:hdd*100,
    win:trades.length?wins.length/trades.length*100:null,pf:trades.length?(lost?sum(wins)/lost:Infinity):null,time:held/eq.length*100,half:[(mid/cap-1)*100,(eq.at(-1)/mid-1)*100]}}

/* Historial completo del periodo, sin la vela que aún no ha cerrado */
const TFS_SEC={'1h':3600,'1d':86400},btCache={key:'',at:0,bars:null};
async function btBars(days,progress){
  const id=st.symbol,tf=st.tf,sec=TFS_SEC[tf],key=[id,tf,days].join();
  if(btCache.key===key&&Date.now()-btCache.at<6e5)return btCache.bars;
  let all;
  if(isK(id))all=await kbars(id,tf);
  else{const q=(from,n)=>get(`/klines?symbol=${id}&interval=${tf}&startTime=${from}&limit=${n}`),first=(await q(0,1))[0]?.[0];
    if(first===undefined)throw new ApiError('Todavía no hay datos de este símbolo.');
    const from=days?Math.max(first,Date.now()-days*864e5-WARM*sec*1e3):first,jobs=[];
    for(let t=from;t<Date.now();t+=1000*sec*1e3)jobs.push(t);
    const parts=[];let next=0,done=0;
    await Promise.all(Array.from({length:Math.min(6,jobs.length)},async()=>{while(next<jobs.length){const i=next++;parts[i]=(await q(jobs[i],1000)).map(toBar);progress(++done/jobs.length)}}));
    const seen=new Map();parts.flat().forEach(x=>seen.set(x.time,x));all=[...seen.values()].sort((a,b)=>a.time-b.time)}
  all=all.filter(x=>x.time+sec<=Date.now()/1000);Object.assign(btCache,{key,at:Date.now(),bars:all});return all}

/* Ajustes guardados */
const BKEY='mi-terminal-backtest-v1',okNum=([,,min,max,step],v)=>typeof v==='number'&&v>=min&&v<=max&&(step!==1||Number.isInteger(v));
const fill=(defs,v)=>defs.map((x,i)=>okNum(x,v?.[i])?v[i]:x[1]);
function cleanBt(o){const r={strat:Object.hasOwn(STRATS,o?.strat)?o.strat:'ma',kind:o?.kind==='sma'?'sma':'ema',days:Object.hasOwn(RANGES,o?.days)?String(o.days):'365',costs:fill(COSTS,o?.costs),risk:fill(RISK,o?.risk),p:{}};
  for(const k in STRATS)r.p[k]=fill(STRATS[k].p,o?.p?.[k]);return r}
let bt=cleanBt(null);try{bt=cleanBt(JSON.parse(localStorage.getItem(BKEY)))}catch{}
const btSave=()=>{try{localStorage.setItem(BKEY,JSON.stringify(bt))}catch{}};

/* Señales sobre el gráfico principal */
let signals=null;const marks=L.createSeriesMarkers(candles,[],{zOrder:'top'});
const btKey=()=>st.symbol+' '+st.tf;
function paintSignals(){
  if(signals&&signals.key!==btKey())signals=null;$('btClear').hidden=!signals;
  if(!signals||!bars.length){marks.setMarkers([]);return}
  const m=[];for(const t of signals.trades){m.push({time:t.time,position:'belowBar',shape:'arrowUp',color:'#e4e8ec',size:1.5,text:'Compra'});
    if(!t.live)m.push({time:t.end,position:'aboveBar',shape:'arrowDown',color:t.gain>0?'#5fe0b0':'#ff8a80',size:1.5,text:(t.why==='Señal'?'':t.why+' ')+pct(t.pct)})}
  marks.setMarkers(m.filter(x=>x.time>=bars[0].time))}
$('btClear').onclick=()=>{signals=null;paintSignals()};

/* Ventana */
const btd=$('bt'),pct=v=>(v>=0?'+':'')+num(v,2)+' %',btSay=(t,bad)=>{$('btMsg').textContent=t;$('btMsg').className=bad?'down':''};
let btRun=0,btChart=null,btLines=[],btLast=null;
const field=(label,input)=>el('label',{},label,input);
const pickList=(label,map,value,set)=>{const s=el('select',{},...Object.entries(map).map(([v,n])=>el('option',{value:v,textContent:n,selected:v===value})));s.onchange=()=>{set(s.value);btStale()};return field(label,s)};
const numbers=(defs,values)=>defs.map((x,i)=>{const n=el('input',{type:'number',min:x[2],max:x[3],step:x[4]===1?1:'any',value:values[i]});n.inputMode=x[4]===1?'numeric':'decimal';
  n.oninput=()=>{const v=n.value===''?NaN:+n.value,ok=okNum(x,v);n.setAttribute('aria-invalid',!ok);if(ok){values[i]=v;btStale()}};n.onblur=()=>{n.value=values[i];n.removeAttribute('aria-invalid')};return field(x[0],n)});
// Al cambiar algo, lo que se ve deja de corresponder a los ajustes.
function btStale(){btSave();btRun++;$('btGo').disabled=isT(st.symbol);$('btOut').classList.add('old');if(!$('btOut').hidden)btSay('Has cambiado los ajustes. Pulsa Probar para actualizar el resultado.');else btSay('')}
function btForm(){const s=STRATS[bt.strat];
  $('btOpts').replaceChildren(pickList('Estrategia',Object.fromEntries(Object.entries(STRATS).map(([k,x])=>[k,x.name])),bt.strat,v=>{bt.strat=v;btForm()}),
    ...(s.kind?[pickList('Tipo',{ema:'EMA',sma:'SMA'},bt.kind,v=>{bt.kind=v})]:[]),...numbers(s.p,bt.p[bt.strat]),...numbers(RISK,bt.risk),pickList('Periodo de prueba',RANGES,bt.days,v=>{bt.days=v}),...numbers(COSTS,bt.costs));
  $('btText').textContent=s.text}
$('btOpen').onclick=()=>{setTool(null);$('btTitle').textContent='Backtest · '+label(st.symbol)+' · '+TFS[st.tf];btForm();
  if(btLast?.key!==btKey()){$('btOut').hidden=true;btSay('')}
  $('btGo').disabled=isT(st.symbol);if(isT(st.symbol))btSay('Este símbolo se ve en el gráfico de TradingView, que no permite descargar su historial. Prueba con cripto o con una acción de Binance.');
  btd.showModal()};
$('btClose').onclick=()=>btd.close();btd.onclick=e=>{if(e.target===btd)btd.close()};
$('btGo').onclick=async()=>{
  const my=++btRun,s=STRATS[bt.strat],p=[...bt.p[bt.strat]],bad=s.bad?.(p);if(bad){btSay(bad,true);return}
  $('btGo').disabled=true;btSay('Descargando historial…');
  try{
    const b=await btBars(+bt.days,f=>{if(my===btRun)btSay('Descargando historial… '+Math.round(f*100)+' %')});if(my!==btRun)return;
    const from=+bt.days?Date.now()/1000-bt.days*86400:0;let start=b.findIndex(x=>x.time>=from);if(start<0)start=b.length;start=Math.max(start,s.need(p)+1);
    if(b.length-start<30)throw new ApiError('No hay historial suficiente para probar esta estrategia con este símbolo.');
    const sig=s.run(b.map(x=>x.close),p,bt.kind),r=simulate(b,sig,start,bt.costs,bt.risk);
    if(bt.risk.some(x=>x))r.plain=simulate(b,sig,start,bt.costs).ret;btLast={key:btKey(),...r};btShow(b,r)
  }catch(e){if(my===btRun){$('btOut').hidden=true;btSay(explain(e),true)}}
  finally{if(my===btRun)$('btGo').disabled=false}};
const day=(t,o={dateStyle:'medium'})=>fmtDate(t,o);
function btShow(b,r){
  const first=b[r.start],last=b.at(-1),n=r.trades.length,unit=isK(st.symbol)?'USD':(/(USDT|USDC|FDUSD|EUR|TRY|BRL|BTC|ETH|BNB)$/.exec(st.symbol)||[''])[0],money=v=>num(v,2)+(unit?' '+unit:'');
  const short=+bt.days&&first.time>Date.now()/1000-bt.days*86400+3*86400;
  btSay(`Del ${day(first.time)} al ${day(last.time)}.`+(short?' No hay historial más antiguo para todo el periodo elegido.':''));
  const card=(name,value,note,c)=>el('div',{},el('small',{textContent:name}),el('b',{textContent:value,className:c||''}),el('small',{textContent:note||''})),sign=v=>v>=0?'up':'down';
  $('btCards').replaceChildren(card('Estrategia',pct(r.ret),money(r.final),sign(r.ret)),card('Comprar y mantener',pct(r.holdRet),money(r.hold.at(-1)),sign(r.holdRet)),
    card('Peor caída','−'+num(r.dd,2)+' %','Manteniendo: −'+num(r.holdDd,2)+' %'),card('Operaciones',String(n),r.win===null?'':num(r.win,0)+' % ganadoras'),
    card('Ganancias / pérdidas',r.pf===null?'–':r.pf===Infinity?'Sin pérdidas':num(r.pf,2),'Más de 1 es ganar'),card('Comisiones',money(r.paid),'Invertido el '+num(r.time,0)+' % del tiempo'));
  const d=r.ret-r.holdRet,notes=[n?r.ret<0&&d>=0?`La estrategia también pierde, pero ${num(d,2)} puntos menos que comprar y mantener.`:`La estrategia ${d>=0?'gana a':'queda por detrás de'} comprar y mantener por ${num(Math.abs(d),2)} puntos.`:'La estrategia no ha dado ninguna compra en este periodo.'];
  if(n&&r.plain!==undefined){const c=w=>r.trades.filter(t=>t.why===w).length;notes.push(`Sin stop ni objetivo habría sido ${pct(r.plain)}. Salidas: ${c('Stop')} por stop, ${c('Objetivo')} por objetivo y ${c('Señal')} por señal.`);
    if(r.both)notes.push(`En ${plural(r.both,'vela','velas')} se tocaron el stop y el objetivo, y se ha contado el stop.`)}
  if(n)notes.push(`Primera mitad: ${pct(r.half[0])}. Segunda mitad: ${pct(r.half[1])}.`);
  if(n&&n<30)notes.push(`Con solo ${plural(n,'operación','operaciones')}, el resultado puede deberse al azar.`);
  $('btNotes').textContent=notes.join(' ');$('btOut').hidden=false;$('btOut').classList.remove('old');
  if(!btChart){btChart=L.createChart($('btChart'),{autoSize:true,handleScroll:false,handleScale:false,layout:{background:{color:css('--bg')},textColor:css('--mute')},grid:{vertLines:{visible:false},horzLines:{color:'#1c222a'}},
      rightPriceScale:{borderColor:css('--line')},localization:{timeFormatter:t=>day(t)},timeScale:{borderColor:css('--line'),minBarSpacing:.01,tickMarkFormatter:(t,k)=>day(t,k===0?{year:'numeric'}:k===1?{month:'short'}:{day:'numeric',month:'short'})}});
    btLines=[css('--mute'),css('--accent')].map(color=>btChart.addSeries(L.LineSeries,{color,lineWidth:1.5,priceLineVisible:false,priceFormat:{type:'custom',minMove:.01,formatter:v=>num(v,Math.abs(v)<10?1:0)+' %'}}))}
  const step=Math.ceil(r.eq.length/1000),cap=bt.costs[0];
  [r.hold,r.eq].forEach((v,j)=>btLines[j].setData(v.map((x,i)=>({time:b[r.start+i].time,value:(x/cap-1)*100})).filter((_,i)=>i%step===0||i===v.length-1)));btChart.timeScale().fitContent();
  const opt=st.tf==='1h'?{dateStyle:'short',timeStyle:'short'}:{dateStyle:'medium'},shown=r.trades.slice(-300).reverse();
  $('btRows').replaceChildren(...shown.map(t=>el('tr',{},...[day(t.time,opt),num(t.entry),t.live?'–':day(t.end,opt),num(t.exit),t.why].map(x=>el('td',{textContent:x})),el('td',{textContent:pct(t.pct),className:t.gain>0?'up':'down'}))));
  $('btTrades').hidden=!n;$('btCount').textContent=n>300?'Últimas 300 operaciones':'Ver '+plural(n,'operación','operaciones');$('btSee').hidden=!n}
$('btSee').onclick=()=>{if(!btLast||$('btOut').classList.contains('old'))return;signals={key:btLast.key,trades:btLast.trades};btd.close();paintSignals()};
