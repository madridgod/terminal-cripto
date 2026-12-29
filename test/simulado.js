const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
let fail=false,older=0,socks=[],opens=0;const ms={'1m':6e4,'5m':3e5,'15m':9e5,'1h':36e5,'4h':144e5,'1d':864e5,'1w':6048e5};
const px=t=>90000+4000*Math.sin(t/3e8)+1500*Math.sin(t/4e7)+300*Math.sin(t/7e6);
const bar=(t,m)=>{const o=px(t),c=px(t+m);return[t,o.toFixed(2),(Math.max(o,c)+80).toFixed(2),(Math.min(o,c)-80).toFixed(2),c.toFixed(2),String(100+50*Math.sin(t/1e7)),t+m-1]};
await p.route('https://data-api.binance.vision/**',r=>{if(fail)return r.abort();const u=new URL(r.request().url()),q=u.searchParams,h={'access-control-allow-origin':'*'};let j;
 if(u.pathname.endsWith('klines')){const m=ms[q.get('interval')];let e=+(q.get('endTime')||Date.now());if(q.get('endTime'))older++;e-=e%m;j=[];for(let i=999;i>=0;i--)j.push(bar(e-i*m,m))}
 else if(u.pathname.endsWith('exchangeInfo'))j=q.get('symbol')?{symbols:[{filters:[{filterType:'PRICE_FILTER',tickSize:'0.01000000'}]}]}:{symbols:['BTC','ETH','SOL','LINK','ADA','WBTC','ARB','NVDAB','SPYB','AAPLB'].flatMap(b=>['EUR','USDT'].map(c=>({symbol:b+c,baseAsset:b,quoteAsset:c})))};
 else if(u.pathname.endsWith('24hr'))j=JSON.parse(q.get('symbols')).map((s,i)=>({symbol:s,lastPrice:String(90000/9**i),openPrice:String(89000/9**i)}));
 else {const s=q.get('symbol');if(s&&!/USDT$/.test(s))return r.fulfill({status:400,headers:h,json:{code:-1121}});j=s?{symbol:s}:[{symbol:'SOLUSDT'},{symbol:'LINKUSDT'}]}
 r.fulfill({headers:h,json:j})});
await p.routeWebSocket(/data-stream/,w=>{opens++;socks.push(w)});
const kl=(sym,i,t,c)=>socks.at(-1).send(JSON.stringify({data:{e:'kline',s:sym,k:{t,i,o:'90000',h:'95000',l:'89000',c:String(c),v:'5'}}}));
const ev=x=>p.evaluate(x),ok=(n,v)=>{if(!v)process.exitCode=1;console.log(v?'OK  ':'FAIL',n)};
let ajenos=0;p.on('request',r=>{if(/kraken/.test(r.url()))ajenos++});await p.route('https://www.tradingview-widget.com/**',r=>r.fulfill({contentType:'text/html',body:''}));
await p.goto('file://'+require('path').join(__dirname,'../mi-terminal.html'));await p.waitForTimeout(1200);
ok('carga y en vivo',await ev('bars.length>=1000')&&(await p.textContent('#status'))=='En vivo');
// indicadores contra cálculo de referencia
ok('RSI Wilder (ref 70.46/66.25)',await ev(`(()=>{const r=rsi([44.34,44.09,44.15,43.61,44.33,44.83,45.10,45.42,45.84,46.08,45.89,46.03,45.61,46.28,46.28,46.00]);return Math.abs(r[14]-70.46)<.1&&Math.abs(r[15]-66.25)<.1})()`));
ok('SMA/EMA/BB',await ev(`JSON.stringify([sma([1,2,3,4],3),ema([1,2,3,5],3)])==='[[null,null,2,3],[null,null,2,3.5]]'&&Math.abs(bollinger([2,4,4,4,5,5,7,9],8).up[7]-9)<1e-9`));
ok('MACD',await ev(`(()=>{const v=bars.map(b=>b.close),m=macd(v);return m.line[24]===null&&m.line[25]!==null&&m.signal[32]===null&&m.signal[33]!==null})()`));
const T=await ev('bars.at(-1).time*1000'),n=await ev('bars.length');
kl('BTCUSDT','1h',T,94321);await p.waitForTimeout(100);ok('actualiza vela',await ev('bars.at(-1).close===94321')&&await ev('bars.length')==n);
kl('BTCUSDT','1h',T+36e5,94000);await p.waitForTimeout(100);ok('vela nueva',await ev('bars.length')==n+1);ok('la línea de precio sigue a la última vela',await ev('lastLine.options().price===94000'));
kl('ETHUSDT','1h',T+36e5,1);await p.waitForTimeout(100);ok('ignora otro par',await ev('bars.at(-1).close===94000'));
await p.click('text="RSI"');await p.click('text="MACD"');await p.click('text="Bollinger"');await p.waitForTimeout(400);ok('paneles 3',await ev('chart.panes().length')==3);
await p.screenshot({path:require('os').tmpdir()+'/a.png'});
await p.click('text="RSI"');await p.click('text="MACD"');ok('panel único',await ev('chart.panes().length')==1);
await p.click('text="RSI"');
await ev('chart.timeScale().setVisibleLogicalRange({from:5,to:120})');await p.waitForTimeout(900);
ok('historial antiguo x'+older,older>=1&&await ev('bars.length>1900&&bars.every((b,i)=>!i||b.time>bars[i-1].time)'));
ok('solo 1h y 1D',(await p.textContent('#tfs'))==='1h1D');for(const t of ['1D']){await p.click(`#tfs >> text="${t}"`);await p.waitForTimeout(500);ok('tf '+t,(await p.textContent('#status'))=='En vivo')}
await p.fill('#search','link');await p.click('text="Añadir"');await p.waitForTimeout(600);ok('añade link→LINKUSDT, primero en la lista',await ev("st.symbol==='LINKUSDT'&&document.querySelector('#list li').dataset.s==='LINKUSDT'"));
await p.fill('#search','solana');await p.waitForTimeout(100);ok('busca por nombre',(await p.textContent('#results [aria-selected=true] span'))==='SOL / USDT');
await p.fill('#search','zz zz');await p.waitForTimeout(100);ok('aviso sin resultados',/Sin resultados/.test(await p.textContent('#results')));await p.fill('#search','');
await p.click('[aria-label="Quitar ADAUSDT"]');await p.waitForTimeout(200);
await p.reload();await p.waitForTimeout(800);ok('persistencia',await ev("st.symbol==='LINKUSDT'&&st.tf==='1d'&&!st.watch.includes('ADAUSDT')"));
const sp=()=>ev('chart.timeScale().options().barSpacing'),box=await p.locator('#chart').boundingBox();await p.mouse.move(box.x+500,box.y+200);
const z0=await sp();for(let i=0;i<4;i++){await p.mouse.wheel(0,200);await p.waitForTimeout(40)}await p.waitForTimeout(400);const z=await sp();ok('alejar con la rueda',z<z0*.9);
await p.reload();await p.waitForTimeout(800);ok('recuerda el zoom y vuelve a la última vela',Math.abs(await sp()-z)<.001&&await ev('chart.timeScale().getVisibleLogicalRange().to>bars.length'));
await p.click('#tfs >> text="1h"');await p.waitForTimeout(500);ok('el zoom se mantiene al cambiar',Math.abs(await sp()-z)<.001);await p.click('#tfs >> text="1D"');await p.waitForTimeout(400);
await ev("localStorage.setItem(KEY,JSON.stringify({...st,tf:'4h',zoom:'x'}))");await ev("st=cleanState(JSON.parse(localStorage.getItem(KEY)));0");ok('periodo retirado y zoom dañado no rompen',await ev("Object.hasOwn(TFS,st.tf)&&st.zoom>=.5"));
await ev("st.zoom=.5;load();0");await p.waitForTimeout(2500);ok('con zoom mínimo rellena todo el ancho',await ev('chart.timeScale().getVisibleLogicalRange().from>=0'));
await ev("st.zoom=3;load();0");await p.waitForTimeout(500);const o=opens;await socks.at(-1).close();await p.waitForTimeout(1800);ok('reconecta',opens>o&&(await p.textContent('#status'))=='En vivo');
await p.setViewportSize({width:390,height:800});await p.waitForTimeout(400);ok('sin desborde móvil',await ev('document.documentElement.scrollWidth<=390'));console.log(await ev("document.documentElement.scrollWidth+' '+[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>391&&!e.closest('aside')).slice(0,6).map(e=>e.tagName+e.id+Math.round(e.getBoundingClientRect().right))"));await p.screenshot({path:require('os').tmpdir()+'/m.png'});
fail=true;await p.click('#tfs >> text="1h"');await p.waitForTimeout(400);ok('error visible',await p.isVisible('#msg'));fail=false;await p.click('#retry');await p.waitForTimeout(600);ok('reintento',await ev('bars.length>=1000')&&!await p.isVisible('#msg'));
// Bolsa: solo TradingView, nunca versiones tokenizadas
const T1=()=>p.textContent('#results [aria-selected=true]'),find=async q=>{await p.fill('#search',q);await p.waitForTimeout(80)};
await find('apple');ok('acción por nombre, con su bolsa',/^AAPL · AppleAcción · NASDAQ|^AAPL · Apple.*NASDAQ/.test(await T1()));
ok('no ofrece versiones tokenizadas ni euro cripto',await ev("symbols().then(l=>l.every(x=>x.kind!=='crypto'||!/^(NVDAB|SPYB|AAPLB|EUR)$/.test(x.b))&&l.some(x=>x.s==='BTCUSDT'))"));
await find('s&p 500');ok('índice por nombre',/S&P 500/.test(await T1()));await find('eurusd');ok('divisa',/EURUSD.*FX/.test(await T1()));await find('oro');ok('oro',/oro/i.test(await T1()));
await find('arb');ok('ARB sigue siendo cripto',/^ARB \/ USDT/.test(await T1()));
await find('');await p.click('#results .chips >> text=/^ETF/');await p.waitForTimeout(80);ok('muestra cuántos hay',await ev("counts.stock>150&&counts.etf>50&&counts.fx>15&&found.length===counts.etf&&found.every(x=>x.kind==='etf')"));await p.click('#results .chips >> text="Todo"');
await find('spy');await p.keyboard.press('Enter');await p.waitForTimeout(300);ok('abre el gráfico de TradingView',await ev("st.symbol==='T:AMEX:SPY'")&&await p.isVisible('#tvFrame iframe'));
await ev("localStorage.setItem(KEY,JSON.stringify({symbol:'K:GLDx',tf:'1h',watch:['BTCUSDT','NVDABUSDT','K:NVDAx','K:BRK.Bx','BRKBBUSDT','QQQBUSDT','K:BYDx','EURUSDT','BNBUSDT','ARBUSDT','SHIBUSDT','T:BME:SAN']}))");await p.goto('about:blank');await p.goto('file://'+require('path').join(__dirname,'../mi-terminal.html'));await p.waitForTimeout(600);
ok('convierte lo guardado sin duplicar ni tocar la cripto',await ev("st.symbol==='T:AMEX:GLD'&&st.watch.join()==='BTCUSDT,T:NASDAQ:NVDA,T:NYSE:BRK.B,T:NASDAQ:QQQ,T:OTC:BYDDY,T:FX:EURUSD,BNBUSDT,ARBUSDT,SHIBUSDT,T:BME:SAN'"));
ok('todo el catálogo es válido',await ev("[...TVLIST].every(([id,a])=>okSym(id)&&a.name&&!TVBLOCK.has(tvParts(id).ex))&&[...TOKENS.values()].every(okSym)"));
await p.locator('#list li[data-s="BTCUSDT"] .pick').click();await p.waitForTimeout(500);ok('la cripto sigue en directo',await ev('bars.length>=1000')&&(await p.textContent('#status'))==='En vivo');ok('no contacta con Kraken',ajenos===0);
// Teclado
await ev("st.watch=['BTCUSDT','ETHUSDT','T:BME:SAN'];st.symbol='BTCUSDT';load()");await p.waitForTimeout(300);
const key=async k=>{await p.keyboard.press(k);await p.waitForTimeout(250);return ev('st.symbol')};
await p.locator('#list .pick').first().click();ok('espacio: siguiente',await key('Space')==='ETHUSDT'&&await ev("document.querySelector('#list .on').dataset.s==='ETHUSDT'"));
ok('espacio: llega a TradingView y da la vuelta',await key('Space')==='T:BME:SAN'&&await key('Space')==='BTCUSDT');ok('mayús+espacio: anterior',await key('Shift+Space')==='T:BME:SAN'&&await key('Shift+Space')==='ETHUSDT');
await p.click('#tfs >> text="1D"');ok('tras pulsar un botón también',await key('Space')==='T:BME:SAN'&&await ev("st.tf==='1d'"));
await p.click('#search');ok('escribir un espacio en el buscador no cambia',await key('Space')==='T:BME:SAN');await p.fill('#search','');await p.keyboard.press('Escape');
await p.click('#impOpen');ok('ni con una ventana abierta',await key('Space')==='T:BME:SAN');await p.keyboard.press('Escape');
await p.locator('#list .pick').first().focus();await p.keyboard.press('Tab');await p.keyboard.press('Tab');ok('con Tab, espacio pulsa el botón',await key('Space')==='ETHUSDT');
// Panel de precios
await p.setViewportSize({width:1280,height:800});
const fr=()=>ev("(f=>f?JSON.parse(decodeURIComponent(f.src.split('#')[1])).tabs[0].symbols.map(x=>x.s).join():'')(document.querySelector('#prFrame iframe'))");
await ev("st.watch=['BTCUSDT',...[...TVLIST.keys()].slice(0,65)];st.symbol='BTCUSDT';load()");await p.waitForTimeout(200);
ok('precios: solo bolsa, en grupos',(await fr()).split(',').length===30&&!/BTC/.test(await fr())&&await p.textContent('#prPage')==='1 de 3');
await p.click('#prNext');await p.click('#prNext');ok('precios: cambia de grupo',(await fr()).split(',').length===5&&await p.isDisabled('#prNext'));
await ev("st.symbol=st.watch[40];load()");ok('precios: sigue al gráfico abierto',await p.textContent('#prPage')==='2 de 3');
await ev("window.pf=document.querySelector('#prFrame iframe')");await p.mouse.move(300,300);await key('Space');ok('precios: no recarga al pasar al siguiente',await ev("pf===document.querySelector('#prFrame iframe')&&st.symbol===st.watch[41]"));
await p.click('#prClose');ok('precios: se oculta',await p.isHidden('#prices')&&await fr()==='');
const page='file://'+require('path').join(__dirname,'../mi-terminal.html');await p.goto('about:blank');await p.goto(page);await p.waitForTimeout(300);ok('precios: recuerda que está oculto',await p.isHidden('#prices'));await p.click('#prOpen');ok('precios: vuelve',await p.isVisible('#prices'));
const w0=await ev('st.watch.join()');await p.goto('about:blank');await p.goto(page+'?tvwidgetsymbol=NYSE%3ASCHW%2FPD');await p.waitForTimeout(300);ok('enlace del panel abre el gráfico sin tocar la lista',await ev("st.symbol==='T:NYSE:SCHW/PD'&&!location.search")&&await ev('st.watch.join()')===w0);
await p.goto('about:blank');await p.goto(page+'?tvwidgetsymbol=%3Cimg%3E');await p.waitForTimeout(300);ok('enlace dañado se ignora',await ev("st.symbol==='T:NYSE:SCHW/PD'"));
await p.setViewportSize({width:390,height:800});await p.waitForTimeout(200);ok('móvil: empieza cerrado',await p.isHidden('#prices')&&await fr()==='');await p.click('#prOpen');ok('móvil: se abre sin desborde',await p.isVisible('#prices')&&await ev('document.documentElement.scrollWidth<=390'));await p.click('#prClose');
await p.setViewportSize({width:1280,height:800});await ev("st.watch=['BTCUSDT'];st.symbol='BTCUSDT';load()");ok('sin bolsa no hay panel',await p.isHidden('#prices')&&await p.isHidden('#prOpen'));
console.log('errores:',errs);if(errs.length)process.exitCode=1;await b.close()})()
