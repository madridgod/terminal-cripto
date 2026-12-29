// Backtest con datos simulados y casos calculados a mano.
const {chromium}=require('playwright'),path=require('path'),os=require('os');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:800}}),errs=[],ok=(n,v)=>{if(!v)process.exitCode=1;console.log(v?'OK  ':'FAIL',n)};p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.stack));
const H=36e5,now=Math.floor(Date.now()/H)*H,first=now-9000*H,px=t=>100+20*Math.sin(t/H/60)+5*Math.sin(t/H/9);let calls=0,fail=false;
await p.route('https://data-api.binance.vision/**',r=>{const u=new URL(r.request().url()),q=u.searchParams,h={'access-control-allow-origin':'*'};let j=[];
 if(u.pathname.endsWith('klines')){if(q.get('startTime')){calls++;if(fail)return r.fulfill({status:429,headers:h,json:{}})}
  const m=q.get('interval')==='1d'?24*H:H,n=+q.get('limit');let s=q.get('startTime')!==null?Math.max(Math.ceil(first/m)*m,Math.ceil(+q.get('startTime')/m)*m):Math.floor(+(q.get('endTime')||Date.now())/m)*m-(n-1)*m;
  for(let i=0;i<n&&s<=Date.now();i++,s+=m)if(s>=first)j.push([s,String(px(s)),String(px(s)+3),String(px(s)-3),String(px(s+m)),'5'])}
 else if(u.pathname.endsWith('exchangeInfo'))j={symbols:[{filters:[{filterType:'PRICE_FILTER',tickSize:'0.01'}]}]};r.fulfill({headers:h,json:j})});
await p.routeWebSocket(/data-stream/,()=>{});await p.route('https://www.tradingview-widget.com/**',r=>r.fulfill({contentType:'text/html',body:''}));
await p.goto('file://'+path.join(__dirname,'../mi-terminal.html'));await p.waitForTimeout(600);const ev=x=>p.evaluate(x),w=(n=250)=>p.waitForTimeout(n);
// Señal en la vela 1 → compra en la apertura de la 2 (110); señal en la 3 → venta en la 4 (121). Después compra en la 6 (100) y sigue abierta (90).
const B="[[100,100],[100,105],[110,115],[115,120],[121,118],[118,100],[100,95],[95,90]].map(([open,close],i)=>({time:i,open,close}))";
const near=(a,b)=>Math.abs(a-b)<1e-9;
let r=await ev(`simulate(${B},[i=>i===1||i===5,i=>i===3],1,[1000,0,0])`);
ok('ejecuta en la apertura siguiente',r.trades.length===2&&r.trades[0].time===2&&r.trades[0].entry===110&&r.trades[0].end===4&&r.trades[0].exit===121&&r.trades[1].live===true&&near(r.trades[0].pct,10));
ok('resultado sin costes',near(r.final,990)&&near(r.holdRet,-10)&&near(r.half[0],10)&&near(r.half[1],-10));ok('peor caída',near(r.dd,(1-990/1100)*100)&&near(r.holdDd,25));
ok('aciertos y factor',r.win===50&&near(r.pf,100/110)&&near(r.time,4/7*100));
r=await ev(`simulate(${B},[i=>i===1,i=>i===3],1,[1000,1,2])`);ok('comisión y deslizamiento',near(r.final,1000*.99*.99*121*.98/(110*1.02))&&near(r.paid,10+1000*.99/(110*1.02)*121*.98*.01));
r=await ev(`simulate(${B},[()=>false,()=>true],1,[1000,.1,.1])`);ok('sin operaciones',r.ret===0&&r.dd===0&&r.win===null&&r.pf===null);
ok('no mira el futuro',await ev(`(()=>{const mk=c=>Array.from({length:600},(_,i)=>{const v=100+20*Math.sin(i/25)+6*Math.sin(i/4)+(i>400?c*(i-400):0);return{time:i,open:v-1,close:v}});
 return Object.keys(STRATS).every(k=>{const run=c=>{const b=mk(c);return simulate(b,STRATS[k].run(b.map(x=>x.close),STRATS[k].p.map(x=>x[1]),'ema'),60,[1000,.1,0]).trades.filter(t=>t.end<=400&&!t.live)};const a=run(0);return a.length>0&&JSON.stringify(a)===JSON.stringify(run(5))})})()`));
// Stop y objetivo: compra en la apertura de la vela 2 (100).
const R=(rows,risk,costs='[1000,0,0]')=>ev(`simulate([[100,101,99,100],[100,101,99,100],...${JSON.stringify(rows)}].map(([open,high,low,close],i)=>({time:i,open,high,low,close})),[i=>i===1,i=>i===4],1,${costs},${JSON.stringify(risk)})`),T=(r,why,exit,end)=>r.trades.length===1&&r.trades[0].why===why&&near(r.trades[0].exit,exit)&&r.trades[0].end===end;
const Q=[100,102,98,101];
ok('stop dentro de la vela',T(await R([Q,[101,102,94,97],[97,99,96,98]],[5,0]),'Stop',95,3));ok('stop en la misma vela de compra',T(await R([[100,101,90,92],[92,93,91,92]],[5,0]),'Stop',95,2));
ok('salto por debajo del stop: vende peor',T(await R([Q,[90,91,88,89],[89,90,88,89]],[5,0]),'Stop',90,3));ok('objetivo',T(await R([Q,[101,112,100,111],[111,112,110,111]],[5,10]),'Objetivo',110,3));ok('salto por encima del objetivo',T(await R([Q,[115,118,114,116],[116,117,115,116]],[0,10]),'Objetivo',115,3));
r=await R([Q,[101,112,94,100],[100,101,99,100]],[5,10]);ok('si toca los dos cuenta el stop',T(r,'Stop',95,3)&&r.both===1);
ok('la señal sale antes si llega',T(await R([Q,Q,Q,[103,104,90,91]],[5,0]),'Señal',103,5));ok('sin tocar nada queda abierta',T(await R([Q,Q],[5,10]),'Abierta',101,3));
r=await R([Q,[101,113,100,111],Q],[5,10],'[1000,1,2]');ok('el objetivo no paga deslizamiento y el stop sí',near(r.trades[0].exit,102*1.1)&&near(r.final,1000*.99*.99*1.1)&&near((await R([Q,[101,102,90,97],Q],[5,10],'[1000,1,2]')).final,1000*.99*.99*.95*.98));
// Interfaz
await p.click('#btOpen');await p.click('#btGo');await w(700);
ok('descarga todo el periodo sin huecos',await ev("btCache.bars.length>8700&&btCache.bars.every((b,i,a)=>!i||b.time===a[i-1].time+3600)"));ok('excluye la vela sin cerrar',await ev('btCache.bars.at(-1).time+3600<=Date.now()/1000'));
ok('resultado visible',await p.isVisible('#btOut')&&await ev("btLast.trades.length>10&&document.querySelectorAll('#btCards>div').length===6&&btLines.every(l=>l.data().length<=1001)"));await p.screenshot({path:path.join(os.tmpdir(),'bt-pc.png')});
const c0=calls,inp=i=>p.locator('#btOpts input').nth(i),r0=await ev('btLast.ret');await inp(0).fill('10');ok('avisa si cambias ajustes',/Has cambiado/.test(await p.textContent('#btMsg'))&&await ev("btOut.classList.contains('old')"));
await p.click('#btGo');await w();ok('repetir no vuelve a descargar',calls===c0&&await ev('btLast.ret')!==r0);
await inp(0).fill('60');await p.click('#btGo');ok('valida rápida y lenta',/menor que la lenta/.test(await p.textContent('#btMsg')));await inp(0).fill('9');await inp(0).blur();
for(const s of ['rsi','bb','macd','ma']){await p.locator('#btOpts select').first().selectOption(s);await p.click('#btGo');await w(150);ok('estrategia '+s,await ev("btLast.trades.length>0&&!btOut.classList.contains('old')"))}
{const L=s=>p.locator('#btOpts label',{hasText:s}).locator('input'),base=await ev('btLast.ret');await L('Stop loss').fill('3');await L('Objetivo').fill('6');await p.click('#btGo');await w(150);
ok('stop y objetivo en la interfaz',await ev("btLast.trades.some(t=>t.why==='Stop')&&btLast.trades.some(t=>t.why==='Objetivo')")&&await ev('btLast.plain')===base&&/Sin stop ni objetivo.*por stop/.test(await p.textContent('#btNotes')));await p.screenshot({path:path.join(os.tmpdir(),'bt-stop.png')})}
await p.click('#btCount');ok('lista de operaciones',await p.locator('#btRows tr').count()===await ev('btLast.trades.length'));
await p.click('#btSee');await w();ok('señales en el gráfico',!await ev('btd.open')&&await ev('marks.markers().length>0&&marks.markers().every(m=>m.time>=bars[0].time)')&&await p.isVisible('#btClear'));await p.screenshot({path:path.join(os.tmpdir(),'bt-marcas.png')});
await p.click('#tfs >> text="1D"');await w(500);ok('se quitan al cambiar de periodo',await ev('marks.markers().length===0')&&await p.isHidden('#btClear'));
await p.click('#btOpen');ok('no muestra un resultado de otro periodo',await p.isHidden('#btOut'));await p.click('#btGo');await w(400);ok('funciona en 1D',await ev("btLast.key==='BTCUSDT 1d'&&btOut.hidden===false"));
await p.locator('#btOpts select').nth(2).selectOption('1095');await p.click('#btGo');await w(500);ok('avisa si falta historial',/No hay historial más antiguo/.test(await p.textContent('#btMsg')));
await inp(1).fill('500');await p.click('#btGo');await w(300);ok('historial insuficiente',/suficiente/.test(await p.textContent('#btMsg'))&&await p.isHidden('#btOut'));await inp(1).fill('50');
fail=true;await p.locator('#btOpts select').nth(2).selectOption('90');await p.click('#btGo');await w(400);ok('error de red claro y se puede repetir',/Demasiadas/.test(await p.textContent('#btMsg'))&&await p.isEnabled('#btGo'));fail=false;
await p.reload();await w(600);ok('recuerda los ajustes',await ev("bt.days==='90'&&bt.p.ma[0]===9&&bt.risk.join()==='3,6'"));ok('ajustes dañados',await ev("(()=>{const x=cleanBt({strat:'constructor',days:'7',costs:[-1,'a'],p:{ma:[1.5,1e9]}});return JSON.stringify(x)===JSON.stringify(cleanBt(null))})()"));
await p.setViewportSize({width:390,height:800});await p.click('#btOpen');await p.click('#btGo');await w(500);ok('sin desborde móvil',await ev('document.documentElement.scrollWidth<=390&&btd.scrollWidth<=btd.clientWidth'));await p.screenshot({path:path.join(os.tmpdir(),'bt-m.png')});await ev('btd.scrollTop=520');await w(150);await p.screenshot({path:path.join(os.tmpdir(),'bt-m2.png')});
await p.keyboard.press('Escape');await ev("st.symbol='T:BME:SAN';load();0");await w();await p.click('#btOpen');ok('explica por qué no se puede con TradingView',await p.isDisabled('#btGo')&&/TradingView/.test(await p.textContent('#btMsg')));
console.log('errores:',errs);if(errs.length)process.exitCode=1;await b.close()})()
