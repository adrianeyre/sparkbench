<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Sigue el óvalo

## summary

Conecta los sensores izquierdo y derecho de la barra a la placa, y el robot da la vuelta entera a un óvalo de cinta negra.

## complete

Tu robot dio una vuelta entera al óvalo sin perder la línea. En las rectas, el sensor del centro veía la cinta. En las curvas, la cinta se deslizaba bajo un sensor lateral, y el robot giraba hacia ese lado.

## step:join-sides

El programa todavía no ve los sensores a cada lado del centro. Añade dos Cables: uno desde **D2** de la barra al pin 3 de la placa, y otro desde **D4** al pin 11.

## step:lap

Abre la **Arena** y pulsa **Ejecutar**. El robot debe dar la vuelta entera al óvalo y volver a donde empezó, con los sensores sobre la línea todo el rato.

## tip:lap

Elige **Arena** encima del Banco y pulsa **Ejecutar**. Si ejecutas en el Banco, el robot está levantado sobre un soporte y no puede moverse. Si te pasa, pulsa **Reiniciar** y vuelve a ejecutar en la Arena.

## hint:left-missing

Une el D2 de la barra al pin 3 de la placa, donde lo muestra la pista fantasma.

## hint:right-missing

Une el D4 de la barra al pin 11 de la placa, donde lo muestra la pista fantasma.

## hint:lost-the-line

El robot se salió de la línea en una curva. Solo puede girar cuando un sensor lateral le dice a la placa dónde está la línea. Revisa los dos Cables.

## hint:no-lap

El robot todavía no ha vuelto a su punto de salida. Déjalo funcionando en la Arena y comprueba que sigue las curvas.

## deeper:bang-bang

Este programa solo para una rueda o mueve las dos. Nunca gira con suavidad. Esto se llama control **todo o nada**, como una calefacción que está encendida o apagada. Funciona, pero el robot se tambalea. Los mejores seguidores de línea usan las salidas analógicas para girar más cuando la línea está más lejos del centro.
