/* ---------- Acciones y ETF ----------
   Son versiones tokenizadas que cotizan en Binance (NVDABUSDT) y Kraken (K:NVDAx, contra USD).
   Siguen al valor original, pero no son el precio oficial de la bolsa. Formato: TICKER:Nombre|otros nombres. */
const parse=(s,kind)=>s.trim().split(/\s*;\s*/).map(x=>{const [t,n='']=x.split(':'),[name,alias='']=n.split('|');return[t,{kind,name,alias}]});
const STOCKS=new Map([...parse(`AAPL:Apple;MSFT:Microsoft;NVDA:Nvidia;AMZN:Amazon;GOOGL:Alphabet|Google;META:Meta|Facebook Instagram;TSLA:Tesla;AVGO:Broadcom;AMD:AMD;NFLX:Netflix;
COIN:Coinbase;MSTR:Strategy|MicroStrategy;PLTR:Palantir;INTC:Intel;MU:Micron;TSM:TSMC;ASML:ASML;ARM:Arm;ORCL:Oracle;QCOM:Qualcomm;JPM:JPMorgan;V:Visa;KO:Coca-Cola;PEP:PepsiCo;MCD:McDonald's;
BRK.B:Berkshire Hathaway|Buffett;BRKB:Berkshire Hathaway|Buffett;JNJ:Johnson & Johnson;LLY:Eli Lilly;NVO:Novo Nordisk;PFE:Pfizer;UNH:UnitedHealth;XOM:Exxon Mobil;CVX:Chevron;BABA:Alibaba;UBER:Uber;PYPL:PayPal;HOOD:Robinhood;CRCL:Circle;GME:GameStop;
AAOI:Applied Optoelectronics;ABBV:AbbVie;ABT:Abbott;ACN:Accenture;ADBE:Adobe;ALAB:Astera Labs;AMAT:Applied Materials;AMC:AMC;ANET:Arista Networks;APLD:Applied Digital;APP:AppLovin;ASTS:AST SpaceMobile;AXTI:AXT;AZN:AstraZeneca;
BAC:Bank of America;BE:Bloom Energy;BKR:Baker Hughes;BMNR:BitMine;BTBT:Bit Digital;BTGO:BitGo;BYD:BYD;BYDCO:BYD;CEG:Constellation Energy;CLSK:CleanSpark;CMCSA:Comcast;COHR:Coherent;CORZ:Core Scientific;COST:Costco;CRDO:Credo;CRM:Salesforce;CRWD:CrowdStrike;CRWV:CoreWeave;CSCO:Cisco;
DELL:Dell;DHR:Danaher;DJT:Trump Media;ETN:Eaton;FLNC:Fluence Energy;GEV:GE Vernova;GLW:Corning;GLXY:Galaxy Digital;GPRO:GoPro;GS:Goldman Sachs;HIMS:Hims & Hers;HON:Honeywell;HPE:Hewlett Packard Enterprise|HP;HUT:Hut 8;IBM:IBM;IREN:IREN;KLAC:KLA;LIN:Linde;LITE:Lumentum;LNG:Cheniere Energy;LRCX:Lam Research;
MARA:MARA;MDB:MongoDB;MDT:Medtronic;MELI:MercadoLibre;MRK:Merck;MRNA:Moderna;MRVL:Marvell;NBIS:Nebius;NET:Cloudflare;NOK:Nokia;NU:Nubank;OKLO:Oklo;ONDS:Ondas;OPEN:Opendoor;PANW:Palo Alto Networks;PDD:PDD|Temu Pinduoduo;PG:Procter & Gamble;PL:Planet Labs;PM:Philip Morris;PWR:Quanta Services;
RBLX:Roblox;RCAT:Red Cat;RDDT:Reddit;RIOT:Riot Platforms;RKLB:Rocket Lab;SBET:SharpLink;SKHY:SK Hynix;SMCI:Super Micro;SMR:NuScale;SNDK:Sandisk;SPCE:Virgin Galactic;STX:Seagate;TCENT:Tencent;TENCENT:Tencent;TER:Teradyne;TMO:Thermo Fisher;TMUS:T-Mobile;TTWO:Take-Two;TWST:Twist Bioscience;
USAR:USA Rare Earth;UUUU:Energy Fuels;VRT:Vertiv;VST:Vistra;WBD:Warner Bros. Discovery;WDC:Western Digital;WEN:Wendy's;WULF:TeraWulf;XIAOMI:Xiaomi;MEITUAN:Meituan;KUAISHOU:Kuaishou;POPMART:Pop Mart;ZM:Zoom;
CBRS;SPCX;QNT;SHAZ;ANT;MINIMAX;ZHIPU;ZHONGJI;GIGADEV;FRHC;FWDI;CYPH;PENG;AGPU;BNC;SECZ;BSP`,'stock'),
...parse(`SPY:S&P 500|SP500 SPX US500;QQQ:Nasdaq 100|NDX NAS100;DAX:DAX Alemania|Germany GER40;FEZ:Euro Stoxx 50|EUROSTOXX Europa;VGK:Europa|Vanguard Europe;IWM:Russell 2000;VT:Bolsa mundial|World;VOO:S&P 500 Vanguard|SP500;VTI:Bolsa EE. UU.|Vanguard;
EWG:Alemania|Germany;EWQ:Francia|France CAC;EWU:Reino Unido|UK FTSE;EWJ:Japón|Japan Nikkei;EWY:Corea del Sur|Korea;EWT:Taiwán;EWZ:Brasil|Brazil;IEMG:Mercados emergentes|Emerging;VXUS:Mundo sin EE. UU.;SCHF:Países desarrollados;IJR:Pequeñas empresas EE. UU.;VUG:Crecimiento EE. UU.;
GLD:Oro|Gold;SLV:Plata|Silver;PPLT:Platino;PALL:Paladio;GDX:Mineras de oro;COPX:Mineras de cobre;URA:Uranio;NLR:Energía nuclear;XLE:Energía|Petroleo;XOP:Petróleo y gas;ITA:Defensa;MOO:Agricultura;IGV:Software;SMH:Semiconductores;SOXX:Semiconductores;
IBIT:Bitcoin (ETF);BITX:Bitcoin x2;TQQQ:Nasdaq 100 x3;SQQQ:Nasdaq 100 x-3;SOXL:Semiconductores x3;SOXS:Semiconductores x-3;TMF:Bonos 20 años x3;UVXY:VIX x1,5|Volatilidad;KORU:Corea x3;NVDL:Nvidia x2;MUU:Micron x2;MVLL:Marvell x2;INTW:Intel x2;SGOV:Letras del Tesoro;TBLL:Letras del Tesoro;KSTR:China STAR 50;EWZS:Brasil pequeñas;DRAM;SNXX;ARTY;SKDD;SKUU;BOT;JPST;JAAA`,'etf')]);
const KINDS={stock:'Acción',etf:'ETF',tv:'TradingView'},CATS={all:'Todo',crypto:'Cripto',stock:'Acciones',etf:'ETF e índices',tv:'Bolsa, IBEX y divisas'};
const isK=id=>id.startsWith('K:');
// null si es una criptomoneda.
function asset(id){
  if(isT(id)){const {ex,t}=tvParts(id);return{t,src:ex||'TradingView',kind:'tv',name:'',alias:'',...TVLIST.get(id)}}
  const m=isK(id)?[0,id.slice(2,-1)]:/^([A-Z0-9]+)B(?:USDT|USDC|USD|EUR)$/.exec(id);if(!m||(!isK(id)&&!STOCKS.has(m[1])))return null;
  return{t:m[1],src:isK(id)?'Kraken':'Binance',...(STOCKS.get(m[1])||{kind:'stock',name:'',alias:''})}}
const label=id=>asset(id)?.t||id;

/* Kraken: velas y lista de pares. Entrega las últimas 720 velas y no permite pedir más antiguas. */
const KREST='https://api.kraken.com/0/public/',KMIN={'1m':1,'5m':5,'15m':15,'1h':60,'4h':240,'1d':1440,'1w':10080};
async function kget(path){
  const r=await fetch(KREST+path+(path.includes('?')?'&':'?')+'asset_class=tokenized_asset',{signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw new ApiError('Kraken ha respondido con el error '+r.status+'.');const j=await r.json();
  if(j.error?.length)throw new ApiError(/Rate|Too many/i.test(j.error[0])?'Demasiadas peticiones a Kraken. Espera un minuto.':/Unknown/i.test(j.error[0])?'Kraken ya no ofrece ese símbolo.':'Kraken ha respondido: '+j.error[0]);
  return j.result}
let kall=null;const quiet=new Set();  // Menos de 10 operaciones en 24 h.
const kpairs=()=>kall??=fetch(KREST+'AssetPairs?aclass_base=tokenized_asset',{signal:AbortSignal.timeout(15000)}).then(r=>r.json()).then(j=>{
  if(j.error?.length)throw new ApiError('Kraken ha respondido: '+j.error[0]);
  return new Map(Object.values(j.result).filter(p=>/^[A-Za-z0-9.]+x\/USD$/.test(p.wsname)&&p.status==='online').map(p=>['K:'+p.wsname.slice(0,-4),p.pair_decimals]))}).then(async m=>{
  try{const t=await kget('Ticker');for(const id of m.keys()){const v=t[id.slice(2)+'USD'];if(v&&v.t[1]<10)quiet.add(id)}}catch{}return m}).catch(e=>{kall=null;throw e});
async function kbars(id,tf){
  const r=await kget(`OHLC?pair=${encodeURIComponent(id.slice(2)+'USD')}&interval=${KMIN[tf]}`),k=Object.values(r).find(Array.isArray)||[];
  // Fuera de horario Kraken repite velas planas sin operaciones: se omiten.
  return k.filter((x,i)=>x[7]>0||i===k.length-1).map(x=>({time:x[0],open:+x[1],high:+x[2],low:+x[3],close:+x[4],volume:+x[6]}))}
