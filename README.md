# terminal-cripto

Terminal de gráficos de cripto en directo con datos públicos de Binance, y de bolsa, ETF, índices y divisas con TradingView. No necesita cuentas ni claves.

Todo lo que no es cripto se abre en el gráfico gratuito de TradingView, con el precio de su bolsa o bróker (a menudo con 15 minutos de retraso).
En ese gráfico no funcionan los dibujos, los indicadores ni el backtest propios.

Pruébalo: https://madridgod.github.io/terminal-cripto/

![Captura](captura.png)

## Usarlo

```bash
node src/build.js
```

Crea `mi-terminal.html`, un único archivo que se abre en el navegador. No se guarda en el repositorio porque se genera.

## Indicadores

EMA, SMA, Bollinger, RSI y MACD. El botón **Indicadores** permite añadir varios del mismo tipo y cambiar periodos, colores y grosor.
Los botones de al lado los muestran u ocultan.

## Backtest

Prueba un cruce de medias, RSI, Bollinger o MACD con el símbolo y el periodo que estés viendo, y lo compara con comprar y mantener.
La señal se decide al cierre de una vela y se ejecuta en la apertura de la siguiente, con comisión y deslizamiento. Solo compras, con todo el capital.
El stop loss y el objetivo son opcionales. Si una vela toca los dos, cuenta el stop.
Solo funciona con cripto.

## Precios de bolsa

Debajo de la lista, un panel de TradingView muestra el precio y la variación de lo que no es cripto, en grupos de 30.
El botón **Precios** lo muestra u oculta. Al pulsar un nombre se abre su gráfico en otra pestaña.

## Teclado

`Espacio` abre el siguiente símbolo de tu lista y `Mayús+Espacio` el anterior.
Si has pulsado dentro del gráfico de TradingView, saca antes el ratón de él.

## Dibujar

Elige una herramienta y haz dos clics, o arrastra. Pulsa un dibujo para moverlo o cambiar sus extremos.
Al elegir una herramienta o un dibujo aparecen el color, el grosor (o tamaño del texto) y el tipo de línea. Cada herramienta recuerda el último estilo.
`Supr` borra, `Ctrl+Z` deshace, `Esc` cancela y doble clic edita un texto. Se guardan por símbolo en el navegador.

## Pasarlo a otro dispositivo

El botón **Copia** descarga un archivo con tu lista, indicadores, dibujos y estilos, y lo carga en otro navegador.

## Archivos

- `src/index.html`: la aplicación
- `src/lightweight-charts.js`: librería de gráficos de TradingView 5.4.0 (Apache 2.0)
- `src/tradingview.js`: catálogo de bolsa, ETF, índices y divisas, y gráfico de TradingView
- `src/precios.js`: panel de precios de bolsa
- `src/indicadores.js`: cálculo y ajustes de los indicadores
- `src/dibujos.js`: herramientas de dibujo
- `src/importar.js`: importar una lista de TradingView
- `src/backtest.js`: prueba de estrategias
- `src/copia.js`: copia de seguridad
- `src/build.js`: une todo en `mi-terminal.html`
- `test/`: pruebas con datos simulados; necesitan Playwright

```bash
node test/simulado.js
```

```bash
node test/dibujos.js
```

```bash
node test/copia.js
```

```bash
node test/importar.js
```

```bash
node test/indicadores.js
```

```bash
node test/backtest.js
```

## Pendiente

Alertas por Telegram.
