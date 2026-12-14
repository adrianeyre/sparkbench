<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

¿Hacia dónde está la línea?

## summary

Pon una barra de sensores de línea debajo del robot. Ve en qué lado está la línea negra, y el robot gira hacia ella.

## complete

Tu robot encontró la línea y la siguió hasta el final. Al principio, solo el sensor a la izquierda del centro veía la cinta. El programa paró la rueda izquierda, así que el robot giró a la izquierda hacia la línea.

## step:add-array

Añade la **barra de sensores de línea de 5 canales**. Sus cinco sensores están en fila debajo de la parte delantera del robot. Cada salida se pone en HIGH sobre una línea negra. Sus Cables a la placa ya están puestos.

## step:find-the-line

Abre la **Arena** y pulsa **Ejecutar**. El robot empieza justo a la derecha de la línea. Debe girar a la izquierda hacia la línea y luego seguirla hasta la zona de meta del final.

## tip:find-the-line

Elige **Arena** encima del Banco y pulsa **Ejecutar**. Si ejecutas en el Banco, el robot está levantado sobre un soporte y no puede moverse. Si te pasa, pulsa **Reiniciar** y vuelve a ejecutar en la Arena.

## hint:needs-array

Añade la barra de sensores de línea de 5 canales desde el cajón de piezas.

## hint:array-unpowered

El VCC de la barra debe unirse al 5V de la placa. Pon la barra donde la muestra la pista fantasma.

## hint:left-not-on-board

La salida D2 de la barra debe unirse al pin 3 de la placa. Pon la barra donde la muestra la pista fantasma.

## hint:middle-not-on-board

La salida D3 de la barra debe unirse al pin 10 de la placa. Pon la barra donde la muestra la pista fantasma.

## hint:right-not-on-board

La salida D4 de la barra debe unirse al pin 11 de la placa. Pon la barra donde la muestra la pista fantasma.

## hint:missed-the-end

El robot no llegó al final de la línea. Comprueba que ejecutaste en la Arena.

## hint:lost-the-line

El robot se salió de la línea. Revisa los Cables de la barra: el sensor izquierdo debe ir al pin 3 y el derecho al pin 11.

## deeper:infrared-reflection

Cada sensor tiene un LED infrarrojo y un sensor de luz uno al lado del otro. La cinta blanca y un suelo claro devuelven casi toda la luz. La cinta negra se la traga. Un comparador en la barra convierte cada lectura en HIGH (oscuro) o LOW (claro). El mando **Sensibilidad** decide dónde cambia.
