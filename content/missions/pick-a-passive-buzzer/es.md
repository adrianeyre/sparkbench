## title

Elige un zumbador pasivo

## summary

Un zumbador pasivo no tiene melodía propia. Un temporizador 555 le da una señal, y suena con ese tono.

## complete

Tu zumbador toca una nota. El 555 conecta y desconecta su salida cientos de veces por segundo. Un zumbador pasivo sigue esa señal, así que la nota es la que fija el temporizador. Un zumbador magnético y un mini zumbador piezoeléctrico funcionan igual, con un sonido y una corriente distintos.

## step:add-capacitor

El temporizador 555 y sus dos resistencias están listos. Añade un **condensador cerámico** desde los pines 2 y 6 del temporizador hasta el riel −. Sus 100 nF son perfectos.

## step:add-buzzer

Añade un **zumbador pasivo** desde la salida del temporizador (pin 3) hasta el riel −. Un **zumbador magnético** o un **mini zumbador piezoeléctrico** también sirve. Pulsa **Ejecutar**.

## hint:needs-capacitor

Arrastra un **condensador cerámico** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:capacitor-not-on-timer

Una pata del condensador debe compartir columna con el Cable de los pines 2 y 6. La otra pata va al riel −.

## hint:needs-buzzer

Arrastra un **zumbador pasivo** desde el cajón **Piezas**.

## hint:buzzer-not-on-output

La pata + del zumbador debe compartir columna con el pin 3 del temporizador.

## hint:buzzer-not-to-minus

La pata − del zumbador debe ir al riel −.

## hint:keep-running

Deja el circuito funcionando un poco más.

## hint:no-sound

El zumbador nunca recibe una tensión alta. Revisa el condensador y que el zumbador esté en el pin 3.

## hint:stuck-on

La tensión del zumbador nunca baja. El temporizador no está alternando. Revisa el condensador.

## deeper:passive-or-active

Un zumbador pasivo es solo una bobina o un cristal que se mueve cuando cambia la tensión. El tono viene de la señal, así que un mismo zumbador puede tocar muchas notas. Un zumbador activo tiene su propio oscilador y siempre toca una sola nota. Uno pasivo cuesta menos de fabricar y necesita una fuente de señal, como un 555 o el tone() de una placa.
