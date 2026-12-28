// Pruebas de los dibujos con datos simulados y ratón real.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:800}}),errs=[];p.on('pageerror',e=>errs.push(e.stack));
const ms={'1h':36e5,'4h':144e5,'1d':864e5},px=t=>90000+4000*Math.sin(t/3e8)+1500*Math.sin(t/4e7);
await p.route('https://data-api.binance.vision/**',r=>{const u=new URL(r.request().url()),q=u.searchParams;let j=[];
 if(u.pathname.endsWith('klines')){const m=ms[q.get('interval')];let e=+(q.get('endTime')||Date.now());e-=e%m;for(let i=999;i>=0;i--){const t=e-i*m,o=px(t),c=px(t+m);j.push([t,o,Math.max(o,c)+80,Math.min(o,c)-80,c,'100'].map((x,k)=>k?String(x):x))}}
 else if(u.pathname.endsWith('exchangeInfo'))j={symbols:[{filters:[{filterType:'PRICE_FILTER',tickSize:'0.01'}]}]};
 r.fulfill({headers:{'access-control-allow-origin':'*'},json:j})});
await p.routeWebSocket(/data-stream/,()=>{});
const ev=x=>p.evaluate(x),ok=(n,v)=>{if(!v)process.exitCode=1;console.log(v?'OK  ':'FAIL',n)},w=()=>p.waitForTimeout(60);
await p.goto('file://'+path.join(__dirname,'../mi-terminal.html'));await p.waitForTimeout(700);
const o=await p.locator('#chart').boundingBox(),P=(x,y)=>[o.x+x,o.y+y],click=async(x,y)=>{await p.mouse.move(...P(x,y));await p.mouse.down();await p.mouse.up();await w()};
const dragM=async(a,b)=>{await p.mouse.move(...P(...a));await p.mouse.down();for(let k=1;k<=8;k++){await p.mouse.move(...P(a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8));await p.waitForTimeout(16)}await p.mouse.up();await w()};
const pick=t=>p.click(`#tools [data-t=${t}]`),last=()=>ev('JSON.stringify(draws.at(-1))');
const near=(a,b,t=8)=>Math.abs(a-b)<=t;
const ptXY=i=>ev(`xy(draws.at(-1).pts[${i}])`);
await pick('trend');await click(200,300);ok('espera al segundo clic',await ev('draws.length===0&&!!draft'));await click(400,200);
let a=await ptXY(0),c=await ptXY(1);ok('tendencia con dos clics',near(a.x,200)&&near(a.y,300,1)&&near(c.x,400)&&near(c.y,200,1)&&await ev('tool===null&&sel===draws[0]'));
await pick('rect');await dragM([450,150],[560,260]);ok('rectángulo arrastrando',await ev("draws[1]?.type==='rect'"));
await pick('fib');await dragM([600,120],[720,330]);ok('fibonacci',await ev("draws[2]?.type==='fib'&&(()=>{const d=draws[2],g=geom(d),l=g.labels.find(l=>l.t.startsWith('0,500'));return Math.abs(l.y-(xy(d.pts[0]).y+xy(d.pts[1]).y)/2)<1})()"));
await pick('range');await dragM([780,330],[860,200]);ok('rango: signo y %',await ev("/^\\+.*\\(\\+.* %\\)$/.test(geom(draws[3]).labels[0].t)"));
await pick('gann');await dragM([80,330],[180,250]);ok('gann 9 líneas, 1/1 pasa por el punto',await ev("(()=>{const d=draws[4],g=geom(d),q=xy(d.pts[1]);return g.lines.length===9&&segDist(q.x,q.y,g.lines[4])<1})()"));
await pick('hray');await click(850,110);await pick('vline');await click(930,200);ok('rayo y vertical con un clic',await ev("draws[5]?.type==='hray'&&draws[6]?.type==='vline'"));
await pick('text');await click(300,120);await p.keyboard.type('Resistencia <b>');await p.keyboard.press('Enter');ok('texto',await ev("draws[7]?.text==='Resistencia <b>'"));
await w();await p.screenshot({path:require('os').tmpdir()+'/dibujos.png'});
// Mover sin desplazar el gráfico
const r0=await ev('JSON.stringify(chart.timeScale().getVisibleLogicalRange())');
await click(300,250);ok('selecciona',await ev("sel?.type==='trend'"));await dragM([300,250],[300,280]);
a=await ev('xy(draws[0].pts[0])');ok('mueve entero sin mover el gráfico',near(a.y,330,2)&&r0===await ev('JSON.stringify(chart.timeScale().getVisibleLogicalRange())'));
const h=await ev('xy(draws[0].pts[1])');await dragM([h.x,h.y],[430,150]);c=await ev('xy(draws[0].pts[1])');ok('mueve un extremo',near(c.x,430)&&near(c.y,150,2));
await p.keyboard.press('Control+z');c=await ev('xy(draws[0].pts[1])');ok('deshacer',near(c.y,h.y,2));
await dragM([1000,60],[900,60]);ok('el gráfico se sigue desplazando',r0!==await ev('JSON.stringify(chart.timeScale().getVisibleLogicalRange())'));
// Persistencia
const saved=await ev('JSON.stringify(draws)');await p.click('#tfs >> text="4h"');await p.waitForTimeout(500);ok('se mantiene al cambiar temporalidad',saved===await ev('JSON.stringify(draws)')&&await ev('draws.every(d=>geom(d))'));
await p.click('text="ETHUSDT"');await p.waitForTimeout(400);ok('separados por símbolo',await ev('draws.length===0'));
await p.click('text="BTCUSDT"');await p.waitForTimeout(400);await p.reload();await p.waitForTimeout(600);ok('se guardan al recargar',saved===await ev('JSON.stringify(draws)'));
const v=await ev("xy(draws.find(d=>d.type==='vline').pts[0])");await click(v.x,60);ok('selecciona vertical',await ev("sel?.type==='vline'"));await p.click('#trash');ok('borrar',await ev("draws.length===7&&!draws.some(d=>d.type==='vline')"));
await pick('trend');await click(100,100);await p.keyboard.press('Escape');ok('Esc cancela',await ev('!draft&&!tool&&draws.length===7'));
// Punto en el futuro, a la derecha de la última vela
const f=await ev('chart.timeScale().logicalToCoordinate(bars.length+3)');await pick('vline');await click(f,60);ok('dibuja en el futuro',await ev('draws.at(-1).pts[0].t>bars.at(-1).time'));
const g=await p.locator('#grip').boundingBox();await p.mouse.move(g.x+8,g.y+15);await p.mouse.down();await p.mouse.move(g.x-192,g.y-85);await p.mouse.up();const g2=await p.locator('#grip').boundingBox();ok('mueve la barra',near(g2.x,g.x-200,2)&&near(g2.y,g.y-100,2));
// Estilos
await p.keyboard.press('Escape');ok('estilo oculto sin selección',await p.isHidden('#style'));
const S=(k,v)=>p.click(`#style [data-k=${k}][data-v='${JSON.stringify(v)}']`),D=t=>ev(`JSON.stringify((({color,w,dash})=>[color,w,dash])(draws.findLast(d=>d.type==='${t}')))`);
await p.click('#tfs >> text="1h"');await p.waitForTimeout(500);
await pick('trend');await S('color','#ee6a5f');await S('w',3);await S('dash',1);await dragM([500,60],[640,90]);ok('elige estilo antes de dibujar',await D('trend')==='["#ee6a5f",3,1]');
ok('dibujo anterior intacto',await ev("draws.find(d=>d.type==='trend').color==='#5aa9e6'"));
await S('color','#35b58a');ok('cambia el seleccionado',await D('trend')==='["#35b58a",3,1]');
ok('se pinta con su color',await ev("geom(draws.at(-1)).lines[0].c==='#35b58a'"));
await p.keyboard.press('Control+z');ok('deshace el color',await D('trend')==='["#ee6a5f",3,1]');
await pick('trend');await dragM([500,120],[640,150]);ok('recuerda el último estilo',await D('trend')==='["#35b58a",3,1]');
await p.evaluate(()=>{const c=document.querySelector('#custom');for(const v of ['#111111','#222222','#abcdef']){c.value=v;c.dispatchEvent(new Event('input'))}c.dispatchEvent(new Event('change'))});
ok('color libre',await D('trend')==='["#abcdef",3,1]');await p.keyboard.press('Control+z');ok('color libre se deshace de una vez',await D('trend')==='["#35b58a",3,1]');
await pick('fib');ok('automático solo donde toca',await p.isVisible("#style [data-v=null]"));await S('color','#e8b04a');await dragM([700,60],[760,90]);ok('fib de un color',await ev("geom(draws.at(-1)).lines.every(l=>l.c==='#e8b04a')"));
await S('color',null);ok('fib vuelve a varios',await ev("new Set(geom(draws.at(-1)).lines.map(l=>l.c)).size>4"));
await pick('text');ok('texto sin tipo de línea',await p.isHidden("#style [data-k=dash]"));await S('w',4);await click(420,200);await p.keyboard.type('Grande');await p.keyboard.press('Enter');ok('tamaño de texto',await ev("(()=>{const g=geom(draws.at(-1));return g.box[3]-g.box[1]>40})()"));
await p.screenshot({path:require('os').tmpdir()+'/estilos.png'});
const s1=await ev('JSON.stringify(draws)');await p.reload();await p.waitForTimeout(600);ok('estilos guardados',s1===await ev('JSON.stringify(draws)')&&await ev("styles.text.w===4"));
await p.evaluate(()=>localStorage.setItem('mi-terminal-dibujos-v1',JSON.stringify({BTCUSDT:[{type:'trend',pts:[{t:1.7e9,p:1},{t:1.8e9,p:2}]},{type:'rect',color:'url(x)',w:99,pts:[{t:1.7e9,p:1},{t:1.8e9,p:2}]}]})));await p.reload();await p.waitForTimeout(600);
ok('lee dibujos antiguos y descarta estilos inválidos',await ev("draws.length===2&&draws.every(d=>d.color==='#5aa9e6'&&d.w===1&&d.dash===0)"));
console.log('errores:',errs);if(errs.length)process.exitCode=1;await b.close()})()
