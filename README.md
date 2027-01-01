# Kururú humano digital

Kururú en vivo para TikTok. Contesta preguntas sobre el tiempo, los ríos y los barrios de Formosa con los mismos datos de la [app de Kururú](https://arielcoceres77.github.io/kururu/).

- **`index.html`**: el escenario. Es lo que se ve en el vivo.
- **`panel.html`**: el panel de administración. Se abre en otra computadora o en el celular.

## Salir en vivo

1. Abrí `panel.html` y copiá el código de 12 caracteres.
2. En la computadora que transmite, abrí `index.html` (mejor en Microsoft Edge), poné el código y tocá **Conectar**.
3. Elegí la voz, probala y tocá **Salir al aire**.
4. En TikTok LIVE Studio, agregá la ventana del escenario y el audio de la computadora.
5. Marcá el vivo como contenido generado con IA.

El código es la llave: quien lo tenga puede manejar a Kururú. No lo muestres en pantalla. Se cambia desde el panel.

## Contestar durante el vivo

Copiá el comentario, pegalo en el panel y apretá Enter. También podés buscar el barrio o la localidad y contestar con un toque. Antes de mandar, la respuesta se puede corregir.

- Si el nombre viene mal escrito, el panel sugiere los parecidos.
- Si Kururú no reconoce el lugar, el panel avisa y espera que lo confirmes.
- Los pedidos de ayuda pasan primero en la fila.

## De dónde salen los datos

El informe de inundación (`inundacion.json`) se lee de la app publicada cada 10 minutos: lo que se actualiza ahí, Kururú lo sabe en el vivo. La altura de los ríos sale del INA y el tiempo, de Open-Meteo. Si no tiene un dato, lo dice.

No es un servicio de emergencia. Para evacuar: 911 o Defensa Civil, 103.

## Claves

No hay ninguna clave en este repositorio, y no hay que subirlas. Se escriben en el panel o en el escenario y quedan en ese navegador.

## Conexión entre computadoras

Los mensajes van cifrados (AES-GCM) por tres servidores públicos de MQTT: EMQX, HiveMQ y Mosquitto. Con uno que funcione alcanza.

## Cambiar el programa

```
cd fuente
npm install
python3 sincronizar.py ../../kururu/fuente   # trae el sapo y el cerebro desde el repo de la app
python3 build.py
```

Los temas y las respuestas están en `cerebro.js`. Un cambio en el **programa** de la app necesita estos pasos; un cambio en los **datos**, no.

Mapas, fotos satelitales y fuentes: los mismos créditos que el [repositorio de Kururú](https://github.com/ArielCoceres77/kururu#readme).
