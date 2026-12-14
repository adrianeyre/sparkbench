## title

Elige un diodo

## summary

Muchos diodos dejan pasar la corriente en un solo sentido. Pon uno delante de un LED y mira lo que cuesta.

## complete

El diodo dejó que el LED se encendiera y se quedó con un poco de la tensión de la pila. Los diodos de silicio como el 1N4004, el 1N4007 y el 1N914 usan unos 0,7 V. Los diodos Schottky y el de germanio usan menos. Si la pila estuviera al revés, cualquiera de ellos la bloquearía.

## step:add-diode

Hay una resistencia de 470 Ω y un LED en la placa. Añade un **diodo** desde el cable rojo hasta la resistencia, con la franja hacia la resistencia. Un **1N4007** es un buen comienzo. Un **1N4004**, **1N914**, **UF4007**, **diodo Schottky** o **diodo de germanio** también sirve.

## step:light-led

Añade el **LED** después de la resistencia, con la pata larga junto a la resistencia y la pata corta a −. Pulsa **Ejecutar**. El LED se enciende y el diodo se queda con un poco de la tensión.

## hint:needs-diode

Arrastra un diodo desde el cajón **Piezas** hasta la placa. Sirve cualquier tipo.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:diode-not-in-place

El diodo debe apuntar desde + hacia la resistencia: su franja (el cátodo) junto a la resistencia.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas** hasta la placa.

## hint:led-not-in-place

El diodo, la resistencia y el LED deben formar un solo bucle: +, diodo, resistencia, LED, −.

## hint:led-current

La corriente del LED aún no es la correcta.

## hint:led-dark

El LED está apagado. Comprueba que el diodo y el LED estén del lado correcto.

## hint:diode-drop

La tensión del diodo no es la que esperamos.

## hint:diode-backwards

El diodo no conduce. Su franja (el cátodo) debe mirar hacia la resistencia, lejos de la pila.

## hint:diode-too-much

El diodo usa demasiada tensión. ¿Está del lado correcto?

## deeper:diode-families

Un diodo rectificador de silicio (1N4004, 1N4007) usa unos 0,7 V y está hecho para potencia. Un diodo pequeño de señal (1N914) usa casi lo mismo, pero conmuta más rápido. Un diodo rápido (UF4007) conmuta aún más rápido. Un diodo Schottky (1N5822, BAT85) desperdicia solo de 0,2 a 0,4 V, así que va bien con tensiones bajas. Un diodo de germanio usa unos 0,3 V. Todos bloquean la corriente en sentido contrario.
