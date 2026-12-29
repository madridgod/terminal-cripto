const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
let fail=false,kfail=false,older=0,socks=[],opens=0;const ms={'1m':6e4,'5m':3e5,'15m':9e5,'1h':36e5,'4h':144e5,'1d':864e5,'1w':6048e5};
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
await p.route('https://api.kraken.com/**',r=>{const u=new URL(r.request().url()),q=u.searchParams,h={'access-control-allow-origin':'*'};if(kfail)return r.abort();let j;
 if(u.pathname.endsWith('AssetPairs'))j=Object.fromEntries([['AAPLx',2],['DAXx',2],['AAPLSPV',2]].map(([b,d])=>[b+'USD',{wsname:b+'/USD',pair_decimals:d,status:'online'}]));
 else if(u.pathname.endsWith('Ticker'))j={AAPLxUSD:{t:[5,500]},DAXxUSD:{t:[0,1]}};
 else if(q.get('pair')==='DAXxUSD')j={DAXxUSD:[],last:0};
 else{const m=+q.get('interval')*60,e=Math.floor(Date.now()/1000/m)*m;j={[q.get('pair')]:Array.from({length:720},(_,i)=>[e-(719-i)*m,'340','345','335','342.5','341','10',i%10?3:0]),last:e}}
 r.fulfill({headers:h,json:{error:[],result:j}})});
let ksock,ksub=[];await p.routeWebSocket(/ws.kraken.com/,w=>{ksock=w;ksub=[];w.onMessage(m=>ksub.push(JSON.parse(m)))});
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
await p.click('text="MACD"');await p.click('text="Bollinger"');await p.waitForTimeout(400);ok('paneles 3',await ev('chart.panes().length')==3);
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
// Acciones y ETF
const T1=()=>p.textContent('#results [aria-selected=true]'),find=async q=>{await p.fill('#search',q);await p.waitForTimeout(80)};
await find('apple');ok('acción por nombre, en los dos mercados',await T1()==='AAPL · AppleAcción · Binance'||/^AAPL · Apple.*Binance/.test(await T1()));ok('ofrece Kraken y descarta SPV',(await p.locator('#results [role=option]',{hasText:'Kraken'}).count())===1&&!/SPV/.test(await p.textContent('#results')));
await find('s&p 500');ok('índice por nombre',/^SPY/.test(await T1()));await find('sp500');ok('índice por alias',/^SPY/.test(await T1()));
await find('arb');ok('ARB sigue siendo cripto',/^ARB \/ USDT/.test(await T1()));
await find('');await p.click('#results .chips >> text=/ETF e índices/');await p.waitForTimeout(80);ok('muestra cuántos hay',/Acciones \(2\)/.test(await p.textContent('#results .chips'))&&/ETF e índices \(2\)/.test(await p.textContent('#results .chips')));ok('categoría sin escribir',await ev("found.length===3&&found.every(x=>x.kind==='etf')"));await p.click('#results .chips >> text="Todo"');
await find('dax');ok('marca los poco activos',/Poco activo · Kraken/.test(await p.textContent('#results')));await p.keyboard.press('Enter');await p.waitForTimeout(400);ok('avisa si no hay velas',/apenas se negocia/.test(await p.textContent('#msg')));
await find('apple');await p.locator('#results [role=option]',{hasText:'Kraken'}).click();await p.waitForTimeout(500);
ok('gráfico de Kraken',await ev("st.symbol==='K:AAPLx'&&bars.length>600&&bars.length<720&&digits===2&&noMore")&&(await p.textContent('#status'))==='En vivo');
ok('suscripción a Kraken',ksub.some(m=>m.params.channel==='ohlc'&&m.params.symbol[0]==='AAPLx/USD'&&m.params.interval===60)&&ksub.some(m=>m.params.channel==='ticker'));
const kt=await ev('bars.at(-1).time'),ks=(t,c,s='AAPLx/USD',n=2)=>ksock.send(JSON.stringify({channel:'ohlc',type:'update',data:[{symbol:s,open:340,high:350,low:330,close:c,trades:n,volume:4,interval_begin:new Date(t*1000).toISOString(),interval:60}]})),kn=await ev('bars.length');
ks(kt,349);await p.waitForTimeout(60);ok('Kraken actualiza vela',await ev('bars.at(-1).close===349')&&await ev('bars.length')===kn);ks(kt+3600,348);ks(kt+3600,1,'DAXx/USD');ks(kt+7200,1,'AAPLx/USD',0);await p.waitForTimeout(60);ok('Kraken añade vela e ignora vacías y ajenas',await ev('bars.at(-1).close===348')&&await ev('bars.length')===kn+1);
ksock.send(JSON.stringify({channel:'ticker',type:'snapshot',data:[{symbol:'AAPLx/USD',last:330,change:30,change_pct:10}]}));await p.waitForTimeout(60);ok('variación 24 h',/\+10,00 %/.test(await p.textContent('#list li .c')));
await p.reload();await p.waitForTimeout(700);ok('recuerda el símbolo de Kraken',await ev("st.symbol==='K:AAPLx'&&bars.length>600"));
kfail=true;await p.reload();await p.waitForTimeout(600);ok('avisa si falla Kraken',/Kraken/.test(await p.textContent('#msg')));await find('nvidia');await p.waitForTimeout(100);ok('Binance sigue disponible',/^NVDA/.test(await T1()));await p.keyboard.press('Enter');await p.waitForTimeout(500);ok('acción de Binance',await ev("st.symbol==='NVDABUSDT'&&bars.length>=1000")&&/Nvidia · Acción tokenizada en Binance/.test(await p.textContent('#legend')));
console.log('errores:',errs);if(errs.length)process.exitCode=1;await b.close()})()
