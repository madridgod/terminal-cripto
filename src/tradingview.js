/* ---------- Gráfico integrado de TradingView ----------
   Para lo que no está en Binance ni Kraken (id T:NYSE:DIS). Es su widget gratuito, aislado en un iframe:
   no permite usar aquí los dibujos ni los indicadores propios. */
const isT=id=>id.startsWith('T:'),TVI={'1m':'1','5m':'5','15m':'15','1h':'60','4h':'240','1d':'D','1w':'W'};
const TVLIST=new Map(`CAPITALCOM:SP35=IBEX 35|España Spain;OANDA:DE30EUR=DAX 40|Alemania Germany;OANDA:FR40EUR=CAC 40|Francia;OANDA:SPX500USD=S&P 500 (índice)|SP500 SPX;OANDA:NAS100USD=Nasdaq 100 (índice)|NDX;CAPITALCOM:VIX=VIX|Volatilidad;
FX:EURUSD=Euro / Dólar|EUR USD;OANDA:GBPUSD=Libra / Dólar|GBP USD;OANDA:USDJPY=Dólar / Yen|USD JPY;OANDA:USDCHF=Dólar / Franco suizo|USD CHF;OANDA:XAUUSD=Oro al contado|Gold;TVC:USOIL=Petróleo WTI|Oil Crude;FX:COPPER=Cobre|Copper;
BME:SAN=Santander;BME:BBVA=BBVA;BME:TEF=Telefónica;BME:ITX=Inditex|Zara;BME:IBE=Iberdrola;BME:REP=Repsol;BME:CABK=CaixaBank;BME:ACS=ACS;BME:FER=Ferrovial;BME:AENA=Aena;BME:AMS=Amadeus;BME:ELE=Endesa;BME:NTGY=Naturgy;BME:SAB=Sabadell;BME:BKT=Bankinter;BME:MAP=Mapfre;BME:IAG=IAG|Iberia;BME:GRF=Grifols;BME:CLNX=Cellnex;BME:MEL=Meliá Hotels;BME:FAE=Faes Farma;BME:SLR=Solaria;BME:VID=Vidrala;BME:IDR=Indra;BME:ACX=Acerinox;BME:ENG=Enagás;BME:RED=Redeia|Red Eléctrica;
NYSE:DIS=Disney;NYSE:NKE=Nike;NYSE:MA=Mastercard;NASDAQ:SBUX=Starbucks;NYSE:HD=Home Depot;NASDAQ:ABNB=Airbnb;NYSE:SPOT=Spotify;NASDAQ:BKNG=Booking;NYSE:CAT=Caterpillar;NYSE:T=AT&T;NYSE:VZ=Verizon;
XETR:ALV=Allianz;XETR:SAP=SAP;XETR:RHM=Rheinmetall;EURONEXT:TTE=TotalEnergies;EURONEXT:MC=LVMH;EURONEXT:AIR=Airbus;SIX:NESN=Nestlé;OMXCOP:NOVO_B=Novo Nordisk`.split(/;\s*/).map(x=>{const [id,n]=x.split('='),[name,alias='']=n.split('|');return['T:'+id,{name,alias}]}));
const tvParts=id=>{const v=id.slice(2),i=v.lastIndexOf(':');return{ex:i<0?'':v.slice(0,i),t:v.slice(i+1)}};
// Bolsas y símbolos que TradingView no deja mostrar fuera de su web, y equivalentes comprobados.
const TVBLOCK=new Set(['LSE','HKEX','KRX','TSE']),TVSWAP={IBEX35:'CAPITALCOM:SP35',IBEX:'CAPITALCOM:SP35',VIX:'CAPITALCOM:VIX',DAX:'OANDA:DE30EUR',DEU40:'OANDA:DE30EUR',GER40:'OANDA:DE30EUR',CAC40:'OANDA:FR40EUR',PX1:'OANDA:FR40EUR',FRA40:'OANDA:FR40EUR'};
function tvId(raw){
  const v=raw.toUpperCase(),id='T:'+v,{ex,t}=tvParts(id);
  if(TVSWAP[t]&&!/^(NASDAQ|AMEX|OANDA|CAPITALCOM)$/.test(ex))return{id:'T:'+TVSWAP[t],alt:true};
  return okSym(id)&&!TVBLOCK.has(ex)?{id}:null}
function showTv(){
  const on=isT(st.symbol);document.body.classList.toggle('tv',on);$('inds').inert=on;$('tv').hidden=!on;
  if(!on){$('tvFrame').replaceChildren();return}
  const symbol=st.symbol.slice(2),f=document.createElement('iframe'),name=TVLIST.get(st.symbol)?.name;
  f.title='Gráfico de TradingView: '+(name||symbol);f.allowFullscreen=true;
  f.src='https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=es#'+encodeURIComponent(JSON.stringify({autosize:true,symbol,interval:TVI[st.tf],timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'Etc/UTC',theme:'dark',style:'1',backgroundColor:css('--bg'),allow_symbol_change:false,width:'100%',height:'100%'}));
  $('tvFrame').replaceChildren(f);$('tvLink').href='https://es.tradingview.com/chart/?symbol='+encodeURIComponent(symbol);
  $('tvLink').textContent='Abrir '+(name||symbol)+' en TradingView';document.title=label(st.symbol);status('TradingView','live')}
