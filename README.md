# Kururú humano digital

Kururú en vivo para TikTok: un humano digital con cerebro y voz de ElevenLabs, manejado desde otra pantalla en modo copiloto.

- **[Pantalla](https://arielcoceres77.github.io/kururu-humano-digital/)**: lo que se ve en el vivo.
- **[Control](https://arielcoceres77.github.io/kururu-humano-digital/control.html)**: desde el celular u otra computadora.

## Salir en vivo

1. Abrí la pantalla en la computadora que transmite.
2. Escaneá el QR con el celular, o entrá al control desde otra computadora y poné el código de 6 letras.
3. Tocá **Salir al aire**. El QR desaparece.
4. En TikTok, compartí esa ventana con el audio de la computadora.

Para volver al QR, tecla **Escape**. No lo muestres durante el vivo: quien tenga el código puede manejar a Kururú.

## El control

- **Que conteste**: pegás la pregunta y Enter. Si copiás «Marta: ¿cómo está mi barrio?», la nombra.
- **Barrios** y **Localidades**: un toque y contesta.
- **Cortar**: se calla.
- **Hablar solo**: va contando temas hasta que llega una pregunta.
- Los pedidos de ayuda pasan primero y dicen siempre el mismo texto, con el 911 y el 103.

## Cómo funciona

La pantalla busca el dato en las mismas fuentes que la [app de Kururú](https://arielcoceres77.github.io/kururu/) y se lo pasa al agente, que lo cuenta con sus palabras. Antes de que suene, compara los números de la respuesta con los datos: si aparece uno que no estaba, lo frena y dice el texto verificado. Si ElevenLabs no responde o se acaban los créditos, sigue con la voz del navegador.

El agente se conecta solo mientras habla y se desconecta a los 12 segundos, para gastar menos créditos.

No es un servicio de emergencia. Para evacuar: 911 o Defensa Civil, 103.

## Cambiar el programa

```
cd fuente
npm install
python3 sincronizar.py ../../kururu/fuente
python3 build.py
```

`agente.js` es la voz, `cerebro.js` los datos, `pantalla.js` el vivo y `control.js` el copiloto. La conexión entre pantallas es directa (PeerJS) y, si la red no la deja pasar, va cifrada por servidores públicos de MQTT (`relevo.js`). Créditos de mapas y fotos: los del [repositorio de Kururú](https://github.com/ArielCoceres77/kururu#readme).

## Modo ahorrar

El botón **Modo ahorrar** del control apaga el agente de ElevenLabs. Kururú contesta con las respuestas de la aplicación original y la voz en español del navegador, sin gastar créditos. El botón queda como lo dejaste aunque recargues la pantalla. Para que se escuche, la computadora de la pantalla tiene que tener una voz en español instalada; si no tiene, van solo los subtítulos y el control lo avisa.

## Durante el vivo

La ventana de Kururú tiene que quedar a la vista: si otra ventana la tapa, o si en el teléfono se pasa a otra aplicación, el sistema la frena. Al volver se reconecta sola, sigue al aire y cumple la orden pendiente. El control repite cada orden hasta que la pantalla confirma que la recibió, y avisa si no contesta, si quedó tapada o si se quedó sin sonido (se arregla con un toque en la pantalla). Para volver a ver el código: «Salir del aire y mostrar el código», al final del control.

## Mover la cámara

En la pantalla: un dedo gira, dos dedos acercan, alejan y mueven, y un doble toque le mira la cara a Kururú. Con el mouse: arrastrar, rueda y botón derecho. Lo mismo se hace desde el control, en «Cámara». Cuando cambia de lugar, vuelve a la vista normal.

## Adónde van los evacuados

Sale de `ad`, en `inundacion.json` de la app Kururú, con su fuente y su fecha.
