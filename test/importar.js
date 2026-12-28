// Importación de listas, con datos simulados.
const {chromium}=require('playwright'),path=require('path'),os=require('os');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:800}}),errs=[],ok=(n,v)=>{if(!v)process.exitCode=1;console.log(v?'OK  ':'FAIL',n)};p.on('pageerror',e=>errs.push(e.stack));
const h={'access-control-allow-origin':'*'},bases=['BTC','ETH','SOL','LINK','ARB','AAPLB','NVDAB','SPYB','QQQB',...Array.from({length:620},(_,i)=>'ZZ'+i)];let subs=[],urls=[],calls=[];
await p.route('https://data-api.binance.vision/**',r=>{const u=new URL(r.request().url()),q=u.searchParams;let j=[];
 if(u.pathname.endsWith('klines')){const e=Date.now()-Date.now()%36e5;for(let i=999;i>=0;i--)j.push([e-i*36e5,'100','110','90','105','5'])}
 else if(u.pathname.endsWith('exchangeInfo'))j=q.get('symbol')?{symbols:[{filters:[{filterType:'PRICE_FILTER',tickSize:'0.01'}]}]}:{symbols:bases.flatMap(b=>['USDT','EUR'].map(c=>({symbol:b+c,baseAsset:b,quoteAsset:c})))};
 else if(u.pathname.endsWith('24hr')){const s=JSON.parse(q.get('symbols'));calls.push(s.length);j=s.map(symbol=>({symbol,lastPrice:'5',openPrice:'4'}))}
 r.fulfill({headers:h,json:j})});
await p.route('https://api.kraken.com/**',r=>r.fulfill({headers:h,json:{error:[],result:r.request().url().includes('AssetPairs')?Object.fromEntries(['AAPLx','GLDx','BRK.Bx','DAXx','KOx'].map(b=>[b+'USD',{wsname:b+'/USD',pair_decimals:2,status:'online'}])):{GLDxUSD:{t:[1,50]},DAXxUSD:{t:[0,0]},'BRK.BxUSD':{t:[1,50]},KOxUSD:{t:[1,50]},AAPLxUSD:{t:[1,50]}}}}));
await p.routeWebSocket(/ws.kraken/,()=>{});await p.routeWebSocket(/data-stream/,w=>{urls.push(w.url());w.onMessage(m=>subs.push(JSON.parse(m)))});
await p.goto('file://'+path.join(__dirname,'../mi-terminal.html'));await p.waitForTimeout(500);
const ev=x=>p.evaluate(x),put=async t=>{await p.fill('#impText',t);await p.waitForTimeout(420)},ids=()=>ev('chosen().join()');
await p.click('#impOpen');
await put('###MIS ACCIONES,NASDAQ:AAPL,NYSE:BRK.B,NYSE:KO,###CRIPTO,BINANCE:BTCUSDT,BYBIT:SOLUSDT.P,COINBASE:ETHUSD,###ÍNDICES,SP:SPX,NASDAQ:NDX,TVC:GOLD,XETR:DAX,BME:SAN,BME:KO,FX:EURUSD,TVC:IBEX35,CBOE:VIX,LSE:EXPN,HKEX:327');
ok('formato TradingView',await ids()==='AAPLBUSDT,K:BRK.Bx,K:KOx,BTCUSDT,SOLUSDT,ETHUSDT,SPYBUSDT,QQQBUSDT,K:GLDx,T:OANDA:DE30EUR,T:BME:SAN,T:BME:KO,T:FX:EURUSD,T:CAPITALCOM:SP35,T:CAPITALCOM:VIX');
ok('no confunde otras bolsas y lista lo que falta',/No disponibles \(2\): LSE:EXPN, HKEX:327/.test(await p.textContent('#impMiss')));
ok('explica las sustituciones',/SPY · S&P 500en lugar de SP:SPX/.test(await p.textContent('#impList')));
await p.screenshot({path:path.join(os.tmpdir(),'importar.png')});
await put('btc\neth; Arb\tnvda\n"AAPL"\nLINK/EUR\nK:AAPLx\nBTC\n123.4\n<img src=x onerror=alert(1)>');ok('símbolos sueltos',await ids()==='BTCUSDT,ETHUSDT,ARBUSDT,NVDABUSDT,AAPLBUSDT,LINKEUR,K:AAPLx');
await put('nada,de,esto');ok('sin resultados no deja añadir',await p.isDisabled('#impAdd')&&/ninguno/.test(await p.textContent('#impMsg')));
await p.setInputFiles('#impFile',{name:'lista.txt',mimeType:'text/plain',buffer:Buffer.from('\uFEFFBINANCE:LINKUSDT,BINANCE:ARBUSDT,BINANCE:SOLUSDT')});await p.waitForTimeout(300);
await p.locator('#impList input').nth(1).uncheck();ok('archivo y desmarcar',await ids()==='LINKUSDT,SOLUSDT'&&await p.textContent('#impAdd')==='Añadir 2');
const old=await ev('st.watch.length');await p.click('#impAdd');await p.waitForTimeout(500);
ok('añade arriba sin perder ni duplicar',await ev("st.watch.slice(0,2).join()==='LINKUSDT,SOLUSDT'&&new Set(st.watch).size===st.watch.length&&st.watch.includes('BTCUSDT')")&&await ev('st.watch.length')===old+1&&await ev("st.symbol==='LINKUSDT'"));
await p.click('#impOpen');await put(Array.from({length:601},(_,i)=>'ZZ'+i).join());await p.check('#impSwap');await p.click('#impAdd');ok('límite de 600',/admite 600/.test(await p.textContent('#impMsg'))&&await ev('imp.open'));
subs=[];urls=[];calls=[];await put(Array.from({length:300},(_,i)=>'ZZ'+i).join());await p.click('#impAdd');await p.waitForTimeout(900);
ok('sustituye con lista larga',await ev("st.watch.length===300&&!st.watch.includes('BTCUSDT')"));ok('no satura la dirección',urls.at(-1).length<200&&subs.at(-1).params.length===300&&calls.every(n=>n<=80)&&calls.reduce((a,b)=>a+b,0)>=300);
await p.reload();await p.waitForTimeout(500);ok('se guarda',await ev('st.watch.length===300'));ok('sin desborde móvil',await ev('document.documentElement.scrollWidth<=390'));
// Gráfico integrado
await p.route('https://www.tradingview-widget.com/**',q=>q.fulfill({contentType:'text/html',body:'<p>widget</p>'}));
const cfg=()=>ev("JSON.parse(decodeURIComponent(document.querySelector('#tvFrame iframe').src.split('#')[1]))");
const pickS=async(q,i=0)=>{await p.fill('#search',q);await p.waitForTimeout(150);const t=await p.locator('#results [role=option]').nth(i).textContent();await p.locator('#results [role=option]').nth(i).click();await p.waitForTimeout(400);return t};
ok('IBEX por nombre',/IBEX 35/.test(await pickS('ibex'))&&(await cfg()).symbol==='CAPITALCOM:SP35'&&await p.isVisible('#tv')&&await p.isHidden('#tools'));
await p.click('#tfs >> text="1D"');await p.waitForTimeout(200);ok('temporalidad',(await cfg()).interval==='D');
await pickS('nyse:dis');ok('símbolo con bolsa',await ev("st.symbol==='T:NYSE:DIS'&&st.watch[0]==='T:NYSE:DIS'"));
await pickS('telefonica');ok('sin acentos',(await cfg()).symbol==='BME:TEF');
await p.reload();await p.waitForTimeout(500);ok('se recuerda',(await cfg()).symbol==='BME:TEF'&&(await p.textContent('#status'))==='TradingView');
await pickS('nvda');ok('vuelve al gráfico propio',await ev("st.symbol==='NVDABUSDT'&&bars.length>=1000")&&await p.isHidden('#tv')&&await p.isVisible('#tools')&&await ev("!document.querySelector('#tvFrame iframe')&&!document.querySelector('#inds').inert"));
ok('no pide a Binance símbolos ajenos',subs.concat(urls).every(x=>!/t:|bme|nyse/i.test(JSON.stringify(x))));
const n0=await ev('st.watch.length');await p.goto('about:blank');await p.goto('file://'+path.join(__dirname,'../mi-terminal.html')+'#lista='+encodeURIComponent('NASDAQ:AAPL,BINANCE:BTCUSDT,<b>x'));await p.waitForTimeout(700);
ok('enlace con lista: rellena y espera confirmación',await ids()==='AAPLBUSDT,BTCUSDT'&&await ev("imp.open&&location.hash===''")&&await ev('st.watch.length')===n0);
console.log('errores:',errs);if(errs.length)process.exitCode=1;await b.close()})()
