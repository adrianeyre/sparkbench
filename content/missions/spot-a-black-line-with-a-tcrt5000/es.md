## title

Detecta una línea negra con un TCRT5000

## summary

Un TCRT5000 emite infrarrojos hacia el suelo y vigila lo que rebota. Una línea negra devuelve menos.

## complete

Tu detector de línea funciona. El TCRT5000 tiene un LED infrarrojo y un fototransistor uno al lado del otro. El suelo blanco devuelve mucha luz, así que el fototransistor conduce y el LED se queda apagado. Una línea negra devuelve poca, el fototransistor se corta y el transistor NPN enciende el LED.

## step:add-sensor

Añade un **sensor reflectivo TCRT5000**. Su pata A va a la resistencia de 220 Ω y su pata K junto al cable negro. Su pata C va a la resistencia pull-up de 10 kΩ y su pata E junto al cable negro. Pulsa **Ejecutar**. El suelo es blanco, así que el LED se queda apagado.

## step:cross-the-line

Selecciona el sensor y desliza la **Superficie debajo** hasta 5, casi negro. Rebota poca luz y el LED se enciende.

## tip:cross-the-line

Selecciona el sensor y luego desliza la **Superficie debajo** hacia abajo mientras el Circuito está en marcha.

## hint:needs-sensor

Arrastra un **sensor reflectivo TCRT5000** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:k-not-to-minus

La pata K del sensor debe compartir columna con el cable negro.

## hint:e-not-to-minus

La pata E del sensor debe compartir columna con el cable negro.

## hint:sensor-not-in-loop

Las patas del sensor deben encontrarse con las resistencias: A va a la resistencia de 220 Ω y C a la de 10 kΩ.

## hint:led-dark

El LED está encendido, pero el suelo es blanco. Comprueba las patas del sensor.

## hint:led-lit-early

El LED está encendido, pero el suelo es blanco. Comprueba las patas del sensor.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:surface-still-white

El LED sigue apagado. Selecciona el sensor y desliza la **Superficie debajo** hacia el negro.

## deeper:distance-matters

El sensor funciona mejor a unos 2 o 3 mm de la superficie. Si lo levantas más, vuelve menos luz, incluso de papel blanco. Por eso los robots seguidores de línea fijan los sensores bajos, justo sobre el suelo.
