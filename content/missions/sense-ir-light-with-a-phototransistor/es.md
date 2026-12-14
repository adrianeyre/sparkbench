## title

Detecta luz IR con un fototransistor

## summary

Un fototransistor IR deja pasar corriente cuando le llega luz infrarroja. Usa uno para encender un LED cuando el IR se apaga.

## complete

Tu detector de IR funciona. La luz infrarroja sobre el fototransistor deja pasar corriente de su pata C a su pata E, así que C se queda en bajo. Corta el infrarrojo y deja de conducir. C sube, y el transistor NPN enciende el LED.

## step:add-photo

Añade un **fototransistor IR**. Su pata C va a la columna donde se juntan las dos resistencias de 10 kΩ. Su pata E va junto al cable negro. Pulsa **Ejecutar**. La luz IR es intensa, así que el LED sigue apagado.

## step:cut-the-ir

Selecciona el fototransistor y baja la **Luz IR** a 0,01 mW/cm². El LED se enciende.

## tip:cut-the-ir

Selecciona el fototransistor y luego desliza la **Luz IR** hacia abajo mientras el Circuito está en marcha.

## hint:needs-photo

Arrastra un **fototransistor IR** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:photo-not-in-loop

No circula corriente por el fototransistor. Su pata C debe compartir columna con las dos resistencias de 10 kΩ, y su pata E con el cable negro.

## hint:e-not-to-minus

La pata E del fototransistor debe compartir columna con el cable negro.

## hint:led-dark

El LED está encendido, pero la luz IR es intensa. Comprueba las patas del fototransistor.

## hint:led-lit-early

El LED está encendido, pero la luz IR es intensa. Comprueba las patas del fototransistor.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:ir-still-bright

El LED sigue apagado. Selecciona el fototransistor y baja la **Luz IR** a 0,01 mW/cm².

## deeper:invisible-light

Tus ojos no pueden ver la luz infrarroja, pero un fototransistor sí. La luz sobre su región de base crea una corriente, que se amplifica como la corriente que entra en la base de un transistor. Se usa en mandos a distancia, sensores de línea y alarmas de haz cortado.
