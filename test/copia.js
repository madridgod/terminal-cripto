// Copia de seguridad entre dos navegadores distintos, con datos simulados.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),os=require('os');
(async()=>{const b=await chromium.launch(),errs=[],ok=(n,v)=>{if(!v)process.exitCode=1;console.log(v?'OK  ':'FAIL',n)};
const open=async o=>{const c=await b.newContext({acceptDownloads:true,...o}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.stack));
 await p.route('https://data-api.binance.vision/**',r=>{const u=new URL(r.request().url());let j=[];
  if(u.pathname.endsWith('klines')){const e=Date.now()-Date.now()%36e5;for(let i=999;i>=0;i--)j.push([e-i*36e5,'100','110','90',String(100+i%7),'5'])}
  else if(u.pathname.endsWith('exchangeInfo'))j={symbols:[{filters:[{filterType:'PRICE_FILTER',tickSize:'0.01'}]}]};
  r.fulfill({headers:{'access-control-allow-origin':'*'},json:j})});
 await p.routeWebSocket(/data-stream/,()=>{});await p.goto('file://'+path.join(__dirname,'../mi-terminal.html'));await p.waitForTimeout(500);return p};
const set=(p,f)=>p.evaluate(`(()=>{${f};save();saveDraws()})()`),get=(p,x)=>p.evaluate(x);
const A=await open({viewport:{width:1366,height:800}}),B=await open({viewport:{width:390,height:800}});
await set(A,"const t=bars[950].time;draws.push({type:'trend',color:'#ee6a5f',w:3,dash:1,pts:[{t,p:95},{t:t+36000,p:105}]},{type:'text',color:'#e4e8ec',w:2,dash:0,text:'Ñandú <b>',pts:[{t,p:100}]});st.watch=['LINKUSDT','BTCUSDT'];st.studies=[study('macd',{p:[5,35,5]}),study('ema',{p:[9],c:['#ff0000'],w:4,on:false})]");
await A.evaluate(()=>{store.ETHUSDT=[{type:'hray',color:'#35b58a',w:1,dash:0,pts:[{t:1.7e9,p:2000}]}];styles.trend.w=4;localStorage.setItem(SKEY,JSON.stringify(styles));saveDraws()});
await A.click('#copyOpen');const [d]=await Promise.all([A.waitForEvent('download'),A.click('#copySave')]),file=path.join(os.tmpdir(),'copia-prueba.json');await d.saveAs(file);
ok('descarga con fecha',/^terminal-cripto-\d{4}-\d\d-\d\d\.json$/.test(d.suggestedFilename()));
const load=async(p,f)=>{if(!await get(p,"document.querySelector('#copy').open"))await p.click('#copyOpen');await p.setInputFiles('#copyFile',f);await p.waitForTimeout(100)};
await set(B,"draws.push({type:'vline',color:'#5aa9e6',w:1,dash:0,pts:[{t:bars[960].time,p:100}]});st.watch=['BTCUSDT','SOLUSDT']");
await load(B,file);ok('resumen',/2 símbolos y 3 dibujos/.test(await B.textContent('#copyMsg')));await B.screenshot({path:path.join(os.tmpdir(),'copia.png')});
const go=async(p,id)=>{await Promise.all([p.waitForNavigation(),p.click(id)]);await p.waitForTimeout(500)};
await go(B,'#copyMerge');ok('añadir conserva y suma',await get(B,"draws.length===3&&draws[0].type==='vline'&&store.ETHUSDT.length===1&&st.watch.join()==='BTCUSDT,SOLUSDT,LINKUSDT'"));
await load(B,file);await go(B,'#copyMerge');ok('repetir no duplica',await get(B,'draws.length===3&&store.ETHUSDT.length===1'));
await load(B,file);await go(B,'#copyReplace');
ok('sustituir deja una copia exacta',await get(B,'JSON.stringify([cleanStore(store),st,styles])')===await get(A,'JSON.stringify([cleanStore(store),st,styles])'));
const before=await get(B,'JSON.stringify(localStorage)');
for(const [n,x] of [['no es JSON','hola'],['otro JSON','{"a":1}'],['null','null'],['versión futura',JSON.stringify({app:'terminal-cripto',version:9,state:{watch:[]}})]]){
 await load(B,{name:'x.json',mimeType:'application/json',buffer:Buffer.from(x)});ok('rechaza: '+n,await B.isHidden('#copyLoad')&&/copia/.test(await B.textContent('#copyMsg')))}
ok('un archivo malo no cambia nada',before===await get(B,'JSON.stringify(localStorage)'));
await load(B,{name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'terminal-cripto',version:1,date:'x',state:{symbol:'<img>',tf:'constructor',inds:['toString','rsi'],watch:['<b>','ETHUSDT',5]},draws:{'<x>':[1],BTCUSDT:[{type:'constructor',pts:[]},{type:'hray',color:'red;',w:'9',pts:[{t:1.7e9,p:5,z:1}]},null]},styles:{trend:{w:77}}}))});
await go(B,'#copyReplace');ok('limpia contenido manipulado',await get(B,"st.tf==='1h'&&st.studies.length===6&&st.studies.filter(s=>s.on).map(s=>s.type).join()==='rsi'&&st.watch.join()==='ETHUSDT'&&Object.keys(store).join()==='BTCUSDT'&&store.BTCUSDT.length===1&&store.BTCUSDT[0].color==='#5aa9e6'&&store.BTCUSDT[0].pts[0].z===undefined"));
await get(B,"sel=store.BTCUSDT[0]");await B.evaluate(()=>{document.querySelector('#copyOpen').click();sel=store.BTCUSDT[0]});await B.keyboard.press('Delete');ok('Supr en el diálogo no borra dibujos',await get(B,'draws.length===1'));
await B.keyboard.press('Escape');ok('Esc cierra',!await get(B,"document.querySelector('#copy').open"));ok('sin desborde móvil',await get(B,'document.documentElement.scrollWidth<=390'));
fs.unlinkSync(file);console.log('errores:',errs);if(errs.length)process.exitCode=1;await b.close()})()
