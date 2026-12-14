<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Un nodo meteorológico wifi

## summary

Envía lecturas de temperatura por una wifi de mentira desde la placa estilo NodeMCU, y míralas llegar al Monitor de red.

## complete

Tu nodo meteorológico está en línea. Sus lecturas viajan por wifi hasta un servidor, como un sensor de una casa inteligente. Nada ha salido de tu navegador: la red es de mentira.

## step:add-sensor

La **placa estilo NodeMCU** tiene wifi integrado. Su programa se conecta a una red de mentira y luego envía la temperatura a un servidor cada dos segundos. Selecciona la placa para leerlo.

Añade un **DHT22**. Conecta su **VCC** a **3V3**, su **DATA** a **D2** y su **GND** a **GND**.

## step:run-it

Pulsa **Ejecutar** y abre el **Monitor de red**. La placa se conecta a la red y luego cada lectura aparece como un **POST** a **/weather**, con la temperatura dentro.

## tip:run-it

Pulsa **Ejecutar** y luego abre el **Monitor de red** para ver lo que envía la placa.

## step:warm-it

Ahora calienta la habitación. Selecciona el **DHT22** y pon su **Temperatura** en **30**. El siguiente POST lleva **t=30.0**.

## tip:warm-it

Selecciona el DHT22 y pon la **Temperatura** en **30** mientras funciona.

## hint:sensor-not-wired

El DHT22 necesita tres Cables: **VCC** a **3V3**, **DATA** a **D2** y **GND** a **GND**. Deja vacío su tercer pin.

## hint:nothing-sent

Todavía no ha llegado nada al servidor. Déjalo funcionar: conectarse a la red tarda un momento. Abre el **Monitor Serie** para ver lo que dice la placa.

## hint:not-warmer

Pon la **Temperatura** del DHT22 exactamente en **30** y espera al siguiente POST.

## deeper:post

Un POST envía datos a un servidor. Aquí el cuerpo es `t=` y la temperatura, y el servidor responde con un código: 200 significa que se guardó. Un nodo meteorológico de verdad enviaría a un servidor de internet. Sparkbench lo guarda todo dentro de tu navegador.
