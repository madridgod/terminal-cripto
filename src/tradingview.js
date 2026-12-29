/* ---------- Bolsa, índices, divisas y materias primas ----------
   Todo lo que no es cripto se ve en el gráfico gratuito de TradingView, con el precio de su bolsa o bróker (id T:NYSE:DIS).
   Va aislado en un iframe: no permite usar aquí los dibujos ni los indicadores propios. Formato: BOLSA:TICKER=Nombre|otros nombres. */
const isT=id=>id.startsWith('T:'),TVI={'1h':'60','1d':'D'};
const tvList=(kind,s)=>s.split(/;\s*/).map(x=>{const [id,n]=x.split('='),[name,alias='']=n.split('|');return['T:'+id,{kind,name,alias}]});
const TVLIST=new Map([...tvList('stock',`NASDAQ:AAPL=Apple;NASDAQ:MSFT=Microsoft;NASDAQ:NVDA=Nvidia;NASDAQ:AMZN=Amazon;NASDAQ:GOOGL=Alphabet|Google;NASDAQ:META=Meta|Facebook Instagram;NASDAQ:TSLA=Tesla;NASDAQ:AVGO=Broadcom;
NASDAQ:AMD=AMD;NASDAQ:NFLX=Netflix;NASDAQ:COIN=Coinbase;NASDAQ:MSTR=Strategy|MicroStrategy;NASDAQ:PLTR=Palantir;NASDAQ:INTC=Intel;NASDAQ:MU=Micron;NYSE:TSM=TSMC;
NASDAQ:ASML=ASML;NASDAQ:ARM=Arm;NYSE:ORCL=Oracle;NASDAQ:QCOM=Qualcomm;NYSE:JPM=JPMorgan;NYSE:V=Visa;NYSE:KO=Coca-Cola;NASDAQ:PEP=PepsiCo;
NYSE:MCD=McDonald's;NYSE:BRK.B=Berkshire Hathaway|Buffett;NYSE:JNJ=Johnson & Johnson;NYSE:LLY=Eli Lilly;NYSE:NVO=Novo Nordisk;NYSE:PFE=Pfizer;NYSE:UNH=UnitedHealth;NYSE:XOM=Exxon Mobil;
NYSE:CVX=Chevron;NYSE:BABA=Alibaba;NYSE:UBER=Uber;NASDAQ:PYPL=PayPal;NASDAQ:HOOD=Robinhood;NYSE:CRCL=Circle;NYSE:GME=GameStop;NASDAQ:AAOI=Applied Optoelectronics;
NYSE:ABBV=AbbVie;NYSE:ABT=Abbott;NYSE:ACN=Accenture;NASDAQ:ADBE=Adobe;NASDAQ:ALAB=Astera Labs;NASDAQ:AMAT=Applied Materials;NYSE:AMC=AMC;NYSE:ANET=Arista Networks;
NASDAQ:APLD=Applied Digital;NASDAQ:APP=AppLovin;NASDAQ:ASTS=AST SpaceMobile;NASDAQ:AXTI=AXT;NYSE:AZN=AstraZeneca;NYSE:BAC=Bank of America;NYSE:BE=Bloom Energy;NASDAQ:BKR=Baker Hughes;
NYSE:BMNR=BitMine;NASDAQ:BTBT=Bit Digital;NYSE:BTGO=BitGo;NASDAQ:CEG=Constellation Energy;NASDAQ:CLSK=CleanSpark;NASDAQ:CMCSA=Comcast;NYSE:COHR=Coherent;NASDAQ:CORZ=Core Scientific;
NASDAQ:COST=Costco;NASDAQ:CRDO=Credo;NYSE:CRM=Salesforce;NASDAQ:CRWD=CrowdStrike;NASDAQ:CRWV=CoreWeave;NASDAQ:CSCO=Cisco;NYSE:DELL=Dell;NYSE:DHR=Danaher;
NASDAQ:DJT=Trump Media;NYSE:ETN=Eaton;NASDAQ:FLNC=Fluence Energy;NYSE:GEV=GE Vernova;NYSE:GLW=Corning;NASDAQ:GLXY=Galaxy Digital;NASDAQ:GPRO=GoPro;NYSE:GS=Goldman Sachs;
NYSE:HIMS=Hims & Hers;NASDAQ:HON=Honeywell;NYSE:HPE=Hewlett Packard Enterprise|HP;NASDAQ:HUT=Hut 8;NYSE:IBM=IBM;NASDAQ:IREN=IREN;NASDAQ:KLAC=KLA;NASDAQ:LIN=Linde;
NASDAQ:LITE=Lumentum;NYSE:LNG=Cheniere Energy;NASDAQ:LRCX=Lam Research;NASDAQ:MARA=MARA;NASDAQ:MDB=MongoDB;NYSE:MDT=Medtronic;NASDAQ:MELI=MercadoLibre;NYSE:MRK=Merck;
NASDAQ:MRNA=Moderna;NASDAQ:MRVL=Marvell;NASDAQ:NBIS=Nebius;NYSE:NET=Cloudflare;NYSE:NOK=Nokia;NYSE:NU=Nubank;NYSE:OKLO=Oklo;NASDAQ:ONDS=Ondas;
NASDAQ:OPEN=Opendoor;NASDAQ:PANW=Palo Alto Networks;NASDAQ:PDD=PDD|Temu Pinduoduo;NYSE:PG=Procter & Gamble;NYSE:PL=Planet Labs;NYSE:PM=Philip Morris;NYSE:PWR=Quanta Services;NYSE:RBLX=Roblox;
NASDAQ:RCAT=Red Cat;NYSE:RDDT=Reddit;NASDAQ:RIOT=Riot Platforms;NASDAQ:RKLB=Rocket Lab;NASDAQ:SBET=SharpLink;NASDAQ:SKHY=SK Hynix;NASDAQ:SMCI=Super Micro;NYSE:SMR=NuScale;
NASDAQ:SNDK=Sandisk;NYSE:SPCE=Virgin Galactic;NASDAQ:STX=Seagate;NASDAQ:TER=Teradyne;NYSE:TMO=Thermo Fisher;NASDAQ:TMUS=T-Mobile;NASDAQ:TTWO=Take-Two;NASDAQ:TWST=Twist Bioscience;
NASDAQ:USAR=USA Rare Earth;AMEX:UUUU=Energy Fuels;NYSE:VRT=Vertiv;NYSE:VST=Vistra;NASDAQ:WDC=Western Digital;NASDAQ:WEN=Wendy's;NASDAQ:WULF=TeraWulf;NASDAQ:ZM=Zoom;
NASDAQ:CBRS=Cerebras;NASDAQ:SPCX=SpaceX;NASDAQ:QNT=Quantinuum;NASDAQ:SHAZ=SharonAI;NASDAQ:ANT=Anthropic;NASDAQ:FRHC=Freedom Holding;NASDAQ:FWDI=Forward Industries;NASDAQ:CYPH=Cypherpunk Technologies;
NASDAQ:PENG=Penguin Solutions;NASDAQ:AGPU=Axe Compute;NASDAQ:BNC=BNB Standard;NYSE:SECZ=Securitize;NASDAQ:BSP=Bending Spoons;
BME:SAN=Santander;BME:BBVA=BBVA;BME:TEF=Telefónica;BME:ITX=Inditex|Zara;BME:IBE=Iberdrola;BME:REP=Repsol;BME:CABK=CaixaBank;BME:ACS=ACS;BME:FER=Ferrovial;BME:AENA=Aena;BME:AMS=Amadeus;BME:ELE=Endesa;BME:NTGY=Naturgy;BME:SAB=Sabadell;BME:BKT=Bankinter;BME:MAP=Mapfre;BME:IAG=IAG|Iberia;BME:GRF=Grifols;BME:CLNX=Cellnex;BME:MEL=Meliá Hotels;BME:FAE=Faes Farma;BME:SLR=Solaria;BME:VID=Vidrala;BME:IDR=Indra;BME:ACX=Acerinox;BME:ENG=Enagás;BME:RED=Redeia|Red Eléctrica;
NYSE:DIS=Disney;NYSE:NKE=Nike;NYSE:MA=Mastercard;NASDAQ:SBUX=Starbucks;NYSE:HD=Home Depot;NASDAQ:ABNB=Airbnb;NYSE:SPOT=Spotify;NASDAQ:BKNG=Booking;NYSE:CAT=Caterpillar;NYSE:T=AT&T;NYSE:VZ=Verizon;
XETR:ALV=Allianz;XETR:SAP=SAP;XETR:RHM=Rheinmetall;EURONEXT:TTE=TotalEnergies;EURONEXT:MC=LVMH;EURONEXT:AIR=Airbus;SIX:NESN=Nestlé;OMXCOP:NOVO_B=Novo Nordisk`),
...tvList('etf',`AMEX:SPY=S&P 500|SP500 SPX US500;NASDAQ:QQQ=Nasdaq 100|NDX NAS100;NASDAQ:DAX=DAX Alemania|Germany GER40;AMEX:FEZ=Euro Stoxx 50|EUROSTOXX Europa;AMEX:VGK=Europa|Vanguard Europe;AMEX:IWM=Russell 2000;AMEX:VT=Bolsa mundial|World;AMEX:VOO=S&P 500 Vanguard|SP500;
AMEX:VTI=Bolsa EE. UU.|Vanguard;AMEX:EWG=Alemania|Germany;AMEX:EWQ=Francia|France CAC;AMEX:EWU=Reino Unido|UK FTSE;AMEX:EWJ=Japón|Japan Nikkei;AMEX:EWY=Corea del Sur|Korea;AMEX:EWT=Taiwán;AMEX:EWZ=Brasil|Brazil;
AMEX:IEMG=Mercados emergentes|Emerging;NASDAQ:VXUS=Mundo sin EE. UU.;AMEX:SCHF=Países desarrollados;AMEX:IJR=Pequeñas empresas EE. UU.;AMEX:VUG=Crecimiento EE. UU.;AMEX:GLD=Oro|Gold;AMEX:SLV=Plata|Silver;AMEX:PPLT=Platino;
AMEX:PALL=Paladio;AMEX:GDX=Mineras de oro;AMEX:COPX=Mineras de cobre;AMEX:URA=Uranio;AMEX:NLR=Energía nuclear;AMEX:XLE=Energía|Petroleo;AMEX:XOP=Petróleo y gas;CBOE:ITA=Defensa;
AMEX:MOO=Agricultura;CBOE:IGV=Software;NASDAQ:SMH=Semiconductores;NASDAQ:SOXX=Semiconductores;NASDAQ:IBIT=Bitcoin (ETF);CBOE:BITX=Bitcoin x2;NASDAQ:TQQQ=Nasdaq 100 x3;NASDAQ:SQQQ=Nasdaq 100 x-3;
AMEX:SOXL=Semiconductores x3;AMEX:SOXS=Semiconductores x-3;AMEX:TMF=Bonos 20 años x3;CBOE:UVXY=VIX x1,5|Volatilidad;AMEX:KORU=Corea x3;NASDAQ:NVDL=Nvidia x2;NASDAQ:MUU=Micron x2;NASDAQ:MVLL=Marvell x2;
NASDAQ:INTW=Intel x2;NYSE:SGOV=Letras del Tesoro;AMEX:TBLL=Letras del Tesoro;AMEX:KSTR=China STAR 50;NASDAQ:EWZS=Brasil pequeñas;CBOE:DRAM=Memorias (Roundhill);CBOE:SNXX=Sandisk x2;AMEX:ARTY=IA y tecnología;
NASDAQ:SKDD=SK Hynix x-2;NASDAQ:SKUU=SK Hynix x2;NASDAQ:BOT=RoboStrategy;AMEX:JPST=Renta fija ultracorta;AMEX:JAAA=CLO AAA`),
...tvList('fx',`CAPITALCOM:SP35=IBEX 35|España Spain;OANDA:DE30EUR=DAX 40|Alemania Germany GER40;OANDA:FR40EUR=CAC 40|Francia;OANDA:EU50EUR=Euro Stoxx 50|EUROSTOXX Europa;OANDA:UK100GBP=FTSE 100|Reino Unido UK;OANDA:JP225USD=Nikkei 225|Japón;
OANDA:SPX500USD=S&P 500|SP500 SPX US500;OANDA:NAS100USD=Nasdaq 100|NDX US100;OANDA:US30USD=Dow Jones|DJI;OANDA:US2000USD=Russell 2000|RUT;CAPITALCOM:VIX=VIX|Volatilidad;CAPITALCOM:DXY=Índice del dólar|Dollar Index;
FX:EURUSD=Euro / Dólar|EUR USD;OANDA:GBPUSD=Libra / Dólar|GBP USD;OANDA:USDJPY=Dólar / Yen|USD JPY;OANDA:USDCHF=Dólar / Franco suizo|USD CHF;
OANDA:XAUUSD=Oro al contado|Gold;OANDA:XAGUSD=Plata al contado|Silver;TVC:USOIL=Petróleo WTI|Oil Crude;TVC:UKOIL=Petróleo Brent|Oil;FX:COPPER=Cobre|Copper;FOREXCOM:PALLADIUM=Paladio|Palladium`)]);
const tvParts=id=>{const v=id.slice(2),i=v.lastIndexOf(':');return{ex:i<0?'':v.slice(0,i),t:v.slice(i+1)}};
const KINDS={stock:'Acción',etf:'ETF',fx:'Índice, divisa o materia prima',tv:'TradingView'},CATS={all:'Todo',crypto:'Cripto',stock:'Acciones',etf:'ETF',fx:'Índices, divisas y materias primas'};
// null si es una criptomoneda.
function asset(id){if(!isT(id))return null;const {ex,t}=tvParts(id);return{t,src:ex||'TradingView',kind:'tv',name:'',alias:'',...TVLIST.get(id)}}
const label=id=>asset(id)?.t||id;

/* Versiones tokenizadas de Binance (NVDABUSDT) y Kraken (K:NVDAx), y euro contra stablecoins: no son el precio de la bolsa.
   No se ofrecen, y las que hubiera guardadas pasan a su equivalente. */
const TOKENS=new Map([...TVLIST].filter(([id,a])=>a.kind!=='fx'&&/^T:(NASDAQ|NYSE|AMEX|CBOE):/.test(id)).map(([id])=>[tvParts(id).t,id]));
for(const [t,id] of Object.entries({BRKB:'NYSE:BRK.B',BYD:'OTC:BYDDY',BYDCO:'OTC:BYDDY',TCENT:'OTC:TCEHY',TENCENT:'OTC:TCEHY',XIAOMI:'OTC:XIACY',MEITUAN:'OTC:MPNGY',WBD:'NASDAQ:WBD'}))TOKENS.set(t,'T:'+id);
for(const t of ['KUAISHOU','POPMART','MINIMAX','ZHIPU','ZHONGJI','GIGADEV'])TOKENS.set(t,'T:'+t);
function modern(id){
  if(isT(id))return id;if(/^EUR(USDT|USDC|EURI)$/.test(id))return'T:FX:EURUSD';
  if(id.startsWith('K:')){const t=id.slice(2,-1);return TOKENS.get(t)||'T:'+t.toUpperCase()}
  const m=/^([A-Z0-9]+)B(?:USDT|USDC|USD|EUR)$/.exec(id);return m&&TOKENS.get(m[1])||id}

// Lo que TradingView no deja mostrar fuera de su web, y equivalentes comprobados.
const TVBLOCK=new Set(['LSE','HKEX','KRX','TSE']),BROKER=/^(OANDA|CAPITALCOM|FOREXCOM|FX|PEPPERSTONE|SAXO)$/,TVSWAP={};
for(const [id,names] of Object.entries({'CAPITALCOM:SP35':'IBEX35 IBEX','CAPITALCOM:VIX':'VIX','CAPITALCOM:DXY':'DXY','OANDA:DE30EUR':'DAX DEU40 GER40 GER30 DE40','OANDA:FR40EUR':'CAC40 PX1 FRA40','OANDA:EU50EUR':'SX5E EU50','OANDA:UK100GBP':'UKX UK100','OANDA:JP225USD':'NI225 JP225',
  'OANDA:SPX500USD':'SPX SPX500 US500 SP500 ES1!','OANDA:NAS100USD':'NDX NDQ NAS100 US100 USTEC NQ1!','OANDA:US30USD':'DJI US30 YM1!','OANDA:US2000USD':'RUT MRUT US2000 RTY1!'}))for(const n of names.split(' '))TVSWAP[n]=id;
function tvId(raw){
  const v=raw.toUpperCase(),id='T:'+v,{ex,t}=tvParts(id);if(TVLIST.has(id))return{id};
  if(Object.hasOwn(TVSWAP,t)&&!BROKER.test(ex))return{id:'T:'+TVSWAP[t],alt:true};
  return okSym(id)&&!TVBLOCK.has(ex)?{id}:null}
function showTv(){
  const on=isT(st.symbol);document.body.classList.toggle('tv',on);$('inds').inert=on;$('tv').hidden=!on;
  if(!on){$('tvFrame').replaceChildren();return}
  const symbol=st.symbol.slice(2),f=document.createElement('iframe'),name=TVLIST.get(st.symbol)?.name;
  f.title='Gráfico de TradingView: '+(name||symbol);f.allowFullscreen=true;
  f.src='https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=es#'+encodeURIComponent(JSON.stringify({autosize:true,symbol,interval:TVI[st.tf],timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'Etc/UTC',theme:'dark',style:'1',backgroundColor:css('--bg'),allow_symbol_change:false,width:'100%',height:'100%'}));
  $('tvFrame').replaceChildren(f);$('tvLink').href='https://es.tradingview.com/chart/?symbol='+encodeURIComponent(symbol);
  $('tvLink').textContent='Abrir '+(name||symbol)+' en TradingView';document.title=label(st.symbol);status('TradingView','live')}
