# terminal-cripto

Terminal de gráficos de cripto, acciones y ETF con datos públicos de Binance y Kraken en directo. No necesita cuentas ni claves.

Las acciones y los ETF son versiones tokenizadas: siguen al valor original, pero no son el precio oficial de la bolsa.
El resto (IBEX, bolsa española, divisas…) se abre en el gráfico gratuito de TradingView, sin los dibujos ni indicadores propios.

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
Kraken solo ofrece unas 720 velas por símbolo.

## Dibujar

Elige una herramienta y haz dos clics, o arrastra. Pulsa un dibujo para moverlo o cambiar sus extremos.
Al elegir una herramienta o un dibujo aparecen el color, el grosor (o tamaño del texto) y el tipo de línea. Cada herramienta recuerda el último estilo.
`Supr` borra, `Ctrl+Z` deshace, `Esc` cancela y doble clic edita un texto. Se guardan por símbolo en el navegador.

## Pasarlo a otro dispositivo

El botón **Copia** descarga un archivo con tu lista, indicadores, dibujos y estilos, y lo carga en otro navegador.

## Archivos

- `src/index.html`: la aplicación
- `src/lightweight-charts.js`: librería de gráficos de TradingView 5.4.0 (Apache 2.0)
- `src/mercados.js`: acciones y ETF, y conexión con Kraken
- `src/tradingview.js`: gráfico integrado de TradingView para lo demás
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
