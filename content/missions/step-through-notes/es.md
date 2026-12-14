## title

Recorre las notas paso a paso

## summary

Un secuenciador de pasos toca la siguiente de ocho notas en cada tic de un reloj. Un 555 lento hace los tics.

## complete

El secuenciador toca una nota nueva en cada tic. Cada flanco de subida en CLK lo avanza un paso, y tras ocho vuelve a empezar. El 555 fija la velocidad: un reloj más lento toca una melodía más lenta. Cambia el **Patrón** para oír una línea de bajo.

## step:add-sequencer

Un reloj 555 está listo y hace tic unas cuatro veces por segundo. Añade un **secuenciador de pasos**. Su pata VCC va al cable rojo y su pata GND al cable negro. Su pata CLK va a la salida del 555, pin 3.

## step:run-it

Pulsa **Ejecutar**. Cada tic toca la siguiente nota. Luego selecciona el secuenciador y pon el **Patrón** en Línea de bajo.

## tip:run-it

Pulsa **Ejecutar**, luego selecciona el secuenciador y pon el **Patrón** en Línea de bajo.

## hint:needs-sequencer

Arrastra un **secuenciador de pasos** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:sequencer-power

La pata VCC del secuenciador debe compartir columna con el cable rojo.

## hint:sequencer-ground

La pata GND del secuenciador debe compartir columna con el cable negro.

## hint:clock-not-on-output

La pata CLK debe compartir columna con la salida del 555, pin 3.

## hint:needs-bassline

Selecciona el secuenciador y pon el **Patrón** en Línea de bajo.

## hint:keep-running

Deja el Circuito en marcha un poco más.

## hint:no-sound

El reloj nunca pasa a alto. Comprueba que la pata CLK del secuenciador esté en el pin 3.

## hint:stuck-on

El reloj nunca pasa a bajo. Deja el Circuito en marcha un poco más.

## deeper:tempo-from-the-clock

El reloj 555 funciona a unos

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Así que el secuenciador toca unas cuatro notas por segundo. Usa un condensador más pequeño para una melodía más rápida.
