/* ---------- Copia de seguridad ----------
   Un archivo JSON con lista, indicadores, dibujos y estilos. Todo lo que se lee se valida como lo guardado. */
const copy=$('copy'),say=t=>{$('copyMsg').textContent=t};let incoming=null;
const drawCount=s=>Object.values(s).reduce((n,l)=>n+l.length,0);
const plural=(n,a,b)=>n+' '+(n===1?a:b);
function readCopy(text){
  let o;try{o=JSON.parse(text)}catch{throw new Error('Ese archivo no es una copia de este terminal.')}
  if(o?.app!=='terminal-cripto'||!o.state||typeof o.state!=='object'||!Array.isArray(o.state.watch))throw new Error('Ese archivo no es una copia de este terminal.');
  if(o.version!==1)throw new Error('Esa copia es de una versión más nueva. Recarga la página y prueba otra vez.');
  const styles={};for(const k in TOOLS)styles[k]=cleanStyle(k,o.styles?.[k]);
  return{date:new Date(o.date),state:cleanState(o.state),draws:cleanStore(o.draws),styles}}
function mergeCopy(c){
  const all={...store};
  for(const k in c.draws){const have=new Set((all[k]||[]).map(d=>JSON.stringify(sortKeys(d))));
    all[k]=[...(all[k]||[]),...c.draws[k].filter(d=>!have.has(JSON.stringify(sortKeys(d))))]}
  return{state:{...st,watch:[...new Set([...st.watch,...c.state.watch])]},draws:all,styles}}
const sortKeys=d=>[d.type,d.pts.map(q=>[q.t,q.p]),d.text||'',d.color,d.w,d.dash];
function applyCopy(c){
  clearTimeout(zoomTimer);zoomTimer=0; // Un zoom pendiente de guardar pisaría la copia al recargar.
  const next=[[KEY,c.state],[DKEY,c.draws],[SKEY,c.styles]],old=[];
  try{for(const [k,v] of next){old.push([k,localStorage.getItem(k)]);localStorage.setItem(k,JSON.stringify(v))}}
  catch{for(const [k,v] of old)try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}
    say('El navegador no ha dejado guardar la copia. No se ha cambiado nada.');return}
  location.reload()}
function resetCopy(){incoming=null;$('copyLoad').hidden=true;$('copyFile').value='';
  say(`Ahora tienes ${plural(st.watch.length,'símbolo','símbolos')} y ${plural(drawCount(store),'dibujo','dibujos')}.`)}
$('copyOpen').onclick=()=>{setTool(null);resetCopy();copy.showModal()};
$('copyClose').onclick=()=>copy.close();
copy.onclick=e=>{if(e.target===copy)copy.close()};
$('copySave').onclick=()=>{
  const now=new Date(),day=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
  const url=URL.createObjectURL(new Blob([JSON.stringify({app:'terminal-cripto',version:1,date:now.toISOString(),state:st,draws:store,styles})],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=`terminal-cripto-${day}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  say('Descarga iniciada. Pasa el archivo al otro dispositivo y cárgalo allí.')};
$('copyPick').onclick=()=>$('copyFile').click();
$('copyFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;incoming=null;$('copyLoad').hidden=true;
  try{if(f.size>5e6)throw new Error('Ese archivo es demasiado grande para ser una copia.');
    incoming=readCopy(await f.text());const d=incoming.date;
    say(`Copia${isNaN(d)?'':' del '+d.toLocaleString('es',{dateStyle:'long',timeStyle:'short'})}: ${plural(incoming.state.watch.length,'símbolo','símbolos')} y ${plural(drawCount(incoming.draws),'dibujo','dibujos')}.`);
    $('copyLoad').hidden=false}
  catch(err){say(err.message)}
  e.target.value=''};
$('copyMerge').onclick=()=>incoming&&applyCopy(mergeCopy(incoming));
$('copyReplace').onclick=()=>incoming&&applyCopy(incoming);
