<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Un robot Pi y Mega: cerebro y músculo

## summary

Deja que un ordenador tipo Pi decida y que una placa estilo Mega actúe: las órdenes serie del Pi hacen girar dos motores.

## complete

El cerebro piensa y el músculo se mueve. Muchos robots se reparten el trabajo así: un ordenador decide y una placa de microcontrolador mueve los motores.

## step:add-driver

Hay dos placas esperando en el Banco. El **ordenador tipo Pi** es el cerebro: su programa en Python envía la letra F (adelante) y luego S (parar). La **placa estilo Mega** es el músculo: su programa convierte cada letra en movimientos de los motores. Selecciona cada una para leer su programa.

Los motores necesitan más corriente de la que puede dar un pin de una placa, así que añade un **controlador de motores estilo L298N** y una **pila** para los motores. Conecta el **+** de la pila al **12V** del controlador, su **−** al **GND** del controlador, y une ese **GND** al **GND** de la Mega.

## step:control-wires

Ahora los Cables de control. Une el **D8** de la Mega al **IN1** del controlador, **D9** a **IN2**, **D10** a **IN3** y **D11** a **IN4**.

## step:add-motors

Añade dos **motores de CC**, uno para cada rueda. Conecta el motor izquierdo a **OUT1** y **OUT2** del controlador, y el motor derecho a **OUT3** y **OUT4**.

## step:usb-link

Por último, une el cerebro con el músculo. Un Cable del pin **USB** del Pi al pin **USB** de la Mega es un enlace USB: lleva las órdenes y además da corriente a la Mega. Aquí los dos Cables se juntan en una columna de la protoboard.

## step:run-it

Pulsa **Ejecutar**. El Pi arranca y luego envía F: los dos motores giran. Dos segundos después envía S, y se paran. Abre el **Monitor Serie** de la Mega para ver llegar cada orden.

## tip:run-it

Pulsa **Ejecutar**, espera a que arranque el Pi y mira los motores.

## hint:driver-not-powered

Une el **+** de la pila al **12V** del controlador, y el **−** de la pila al **GND** del controlador.

## hint:no-common-ground

Une el **GND** del controlador a un pin **GND** de la placa estilo Mega, para que las dos estén de acuerdo en qué es 0 V.

## hint:control-not-wired

Une los pines **D8**, **D9**, **D10** y **D11** de la Mega a los pines **IN1**, **IN2**, **IN3** e **IN4** del controlador, en ese orden.

## hint:motors-not-wired

Cada motor se une a dos salidas: el izquierdo a **OUT1** y **OUT2**, el derecho a **OUT3** y **OUT4**. El **+** del motor va a la primera de cada pareja.

## hint:boards-not-linked

Une el pin **USB** del Pi con el pin **USB** de la Mega, por la misma columna de la protoboard o con un solo Cable.

## hint:no-commands

Todavía no ha llegado ninguna orden a la Mega. Déjalo funcionar: el Pi tarda un momento en arrancar. Comprueba que el enlace USB une los dos pines **USB**.

## hint:motors-still

La orden llegó, pero los motores no giraron. Comprueba que la pila llega al controlador y que los Cables de control van de IN1 a IN4.

## deeper:why-two

Un ordenador como el Pi es bueno decidiendo: puede ejecutar programas grandes, ver con una cámara o hablar con internet. Pero puede pararse un momento para hacer otras tareas. Una placa de microcontrolador hace una sola tarea pequeña, siempre a tiempo. Así que el Pi decide y la Mega mantiene los motores en marcha.

## deeper:h-bridge

Cada mitad del controlador es un puente H: cuatro interruptores alrededor de un motor. Con IN1 en alto e IN2 en bajo, gira hacia un lado. Si los cambias, gira hacia el otro. Los dos en bajo, y se para.
