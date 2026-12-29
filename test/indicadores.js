// Ajustes de los indicadores, con datos simulados.
const {chromium}=require('playwright'),path=require('path'),os=require('os');
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1366,height:800}}),p=await c.newPage(),errs=[],ok=(n,v)=>{if(!v)process.exitCode=1;console.log(v?'OK  ':'FAIL',n)};p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.stack));
let sock,count=1000;await p.route('https://data-api.binance.vision/**',r=>{const u=new URL(r.request().url());let j=[];
 if(u.pathname.endsWith('klines')){const e=Date.now()-Date.now()%36e5;for(let i=count-1;i>=0;i--){const v=100+10*Math.sin(i/17)+3*Math.sin(i/3);j.push([e-i*36e5,String(v),String(v+1),String(v-1),String(v+.3),'5'])}}
 else if(u.pathname.endsWith('exchangeInfo'))j={symbols:[{filters:[{filterType:'PRICE_FILTER',tickSize:'0.01'}]}]};r.fulfill({headers:{'access-control-allow-origin':'*'},json:j})});
await p.routeWebSocket(/data-stream/,w=>{sock=w});
const ev=x=>p.evaluate(x),wait=n=>p.waitForTimeout(n||80),url='file://'+path.join(__dirname,'../mi-terminal.html'),shot=n=>p.screenshot({path:path.join(os.tmpdir(),n)});
await p.goto(url);await wait(600);const on="active.map(a=>studyName(a.s)+a.s.c[0]).join()";
ok('de inicio, solo la EMA 200 blanca',await ev(on)==='EMA 200#ffffff'&&await ev("chart.panes().length===1&&active[0].series[0].options().color==='#ffffff'"));
await ev(`localStorage.setItem(KEY,JSON.stringify({symbol:'ETHUSDT',tf:'1d',zoom:7,watch:['ETHUSDT'],studies:[...oldStudies(['ema20','ema50','rsi','macd']),study('sma',{p:[33]})]}))`);await p.reload();await wait(600);
ok('aplica el aspecto nuevo sin tocar lo demás',await ev(on)==='EMA 200#ffffff,MACD#5aa9e6,SMA 33#c58be0'&&await ev("st.studies.length===8&&st.symbol==='ETHUSDT'&&st.tf==='1d'&&st.zoom===7"));
await p.click('#inds >> text="EMA 20"');await p.reload();await wait(600);ok('solo se aplica una vez',/EMA 20#/.test(await ev(on)));
// Lo guardado por la primera versión
await ev(`localStorage.setItem(KEY,JSON.stringify({look:2,symbol:'BTCUSDT',tf:'1h',inds:['ema50','macd'],watch:['BTCUSDT']}))`);await p.reload();await wait(600);
ok('convierte los ajustes antiguos',await ev("st.studies.map(studyName).join()==='EMA 20,EMA 50,SMA 200,Bollinger,RSI,MACD'&&active.map(a=>studyName(a.s)).join()==='EMA 50,MACD'&&st.inds===undefined"));
await p.click('#indOpen');const rows=p.locator('#indList fieldset');
await p.click('#indAdd >> text="+ EMA"');await wait();ok('añade otra EMA con periodo y color libres',await ev("(()=>{const s=st.studies.at(-1);return s.type==='ema'&&s.p[0]===100&&!st.studies.slice(0,-1).some(x=>x.c.includes(s.c[0]))&&active.length===3})()"));
const num=(r,i)=>rows.nth(r).locator('input[type=number]').nth(i);
await num(6,0).fill('33');await wait();ok('cambia el periodo al momento',await ev("active.at(-1).lines[0].label==='EMA 33'&&active.at(-1).vals.v.at(-1)===ema(bars.map(b=>b.close),33).at(-1)&&active.at(-1).series[0].data().at(-1).value===active.at(-1).vals.v.at(-1)")&&/EMA 33/.test(await p.textContent('#inds'))&&/EMA 33 \d/.test(await p.textContent('#legend')));
for(const v of ['','0','501','2.5'])await num(6,0).fill(v);ok('no aplica valores imposibles',await ev('st.studies[6].p[0]===33')&&await num(6,0).getAttribute('aria-invalid')==='true');await num(6,0).blur();ok('al salir vuelve el último válido',await num(6,0).inputValue()==='33');
await rows.nth(6).locator('input[type=color]').fill('#ff0000');await rows.nth(6).locator('select').selectOption('4');await wait();ok('color y grosor',await ev("(()=>{const o=active.at(-1).series[0].options();return o.color==='#ff0000'&&o.lineWidth===4})()"));
await rows.nth(4).locator('input[type=checkbox]').check();await num(4,1).fill('20');await num(4,2).fill('80');await wait();ok('niveles del RSI',await ev("active.find(a=>a.s.type==='rsi').levels.map(l=>l.options().price).join()==='20,80'"));
await p.click('#indAdd >> text="+ RSI"');await wait();ok('segundo RSI en su panel',await ev("chart.panes().length===4&&st.studies.at(-1).p[0]===7"));
await ev('chart.panes()[1].setHeight(200)');await wait();const h=await ev('chart.panes()[1].getHeight()');await num(5,0).fill('5');await num(5,1).fill('35');await wait();
ok('MACD configurable',await ev("JSON.stringify(active.find(a=>a.s.type==='macd').vals)===JSON.stringify(macd(bars.map(b=>b.close),5,35,9))")&&/MACD 5\/35\/9/.test(await p.textContent('#inds')));ok('ajustar no cambia el tamaño de los paneles',h===await ev('chart.panes()[1].getHeight()'));
await rows.nth(3).locator('input[type=checkbox]').check();await num(3,1).fill('2.5');await wait();ok('Bollinger con decimales',await ev("(()=>{const v=active.find(a=>a.s.type==='bb').vals;const r=bollinger(bars.map(b=>b.close),20,2.5);return v.up.at(-1)===r.up.at(-1)})()"));
await shot('ind-pc.png');
sock.send(JSON.stringify({data:{e:'kline',s:'BTCUSDT',k:{t:await ev('bars.at(-1).time*1000'),i:'1h',o:'100',h:'130',l:'90',c:'125',v:'5'}}}));await wait();ok('sigue el precio en directo',await ev("active.every(a=>a.series.at(-1).data().at(-1).value===a.vals[a.lines.at(-1).key].at(-1))&&bars.at(-1).close===125"));
const saved=await ev('JSON.stringify(st.studies)');await p.reload();await wait(600);ok('se guarda',saved===await ev('JSON.stringify(st.studies)'));
await p.click('#indOpen');await rows.nth(6).locator('button').click();await wait();ok('quitar',await ev("st.studies.length===7&&!st.studies.some(s=>s.p[0]===33)")&&await rows.count()===7);
for(let i=0;i<13;i++)await p.click('#indAdd >> text="+ SMA"');ok('máximo de 20',await p.isDisabled('#indAdd >> text="+ SMA"')&&/máximo/.test(await p.textContent('#indMsg')));
while(await rows.count())await rows.nth(0).locator('button').click();ok('sin indicadores',/No tienes/.test(await p.textContent('#indMsg'))&&await ev('chart.panes().length===1&&active.length===0'));
await p.reload();await wait(600);ok('vacío se respeta',await ev('st.studies.length===0'));
ok('limpia datos manipulados',await ev(`JSON.stringify(cleanState({studies:[null,{type:'constructor'},{type:'ema',p:['9'],c:['red'],w:99},{type:'bb',p:[1e9,NaN]},{type:'rsi',p:[7],on:false}]}).studies)===JSON.stringify([study('ema'),study('bb'),study('rsi',{p:[7,30,70],on:false})])`));
count=50;await p.click('#indOpen');await p.click('#indAdd >> text="+ SMA"');await p.keyboard.press('Escape');await p.reload();await wait(600);ok('avisa si faltan velas',/SMA 200 –/.test(await p.textContent('#legend')));
count=1000;await p.setViewportSize({width:390,height:800});await ev("st.studies=oldStudies(['ema20','rsi','macd']);save()");await p.reload();await wait(600);await shot('ind-m1.png');await p.click('#indOpen');await wait();await shot('ind-m2.png');
ok('sin desborde móvil',await ev("document.documentElement.scrollWidth<=390&&document.querySelector('#indi').scrollWidth<=390"));
await p.mouse.click(200,120);ok('se cierra al tocar fuera',!await ev('indi.open'));
console.log('errores:',errs);if(errs.length)process.exitCode=1;await b.close()})()
