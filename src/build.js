// Une la librería, los dibujos y la aplicación en un único archivo.
const fs=require('fs'),p=require('path'),read=f=>fs.readFileSync(p.join(__dirname,f),'utf8');
fs.writeFileSync(p.join(__dirname,'../mi-terminal.html'),read('index.html').replace('/*LIB*/',()=>read('lightweight-charts.js')).replace('/*INDICADORES*/',()=>read('indicadores.js')).replace('/*MERCADOS*/',()=>read('mercados.js')).replace('/*TRADINGVIEW*/',()=>read('tradingview.js')).replace('/*DIBUJOS*/',()=>read('dibujos.js')).replace('/*COPIA*/',()=>read('copia.js')).replace('/*IMPORTAR*/',()=>read('importar.js')));
