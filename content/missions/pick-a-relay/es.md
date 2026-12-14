## title

Elige un relé

## summary

Un relé es un interruptor accionado por un imán. Su bobina necesita la tensión correcta: 3, 5, 12 o 24 V.

## complete

La bobina hizo saltar el relé, y los contactos encendieron el LED. Un relé de 3 V, 5 V, 12 V o 24 V funciona, pero cada uno necesita una alimentación que coincida con su bobina. La bobina y los contactos no están unidos, así que un circuito pequeño puede conmutar otro distinto.

## step:add-relay

Hay un LED verde con una resistencia de 1 kΩ en la placa. Añade un **relé**. Su pin **C1** va junto al cable rojo y su pin **C2** junto al cable negro. Su pin **COM** va junto al cable rojo, y su pin **NO** a la resistencia. Usa el **relé de 12 V**, u otro: **3 V**, **5 V** o **24 V**.

## step:match-coil

Selecciona la **Fuente de CC** y ajusta su **Tensión** para que coincida con la bobina del relé: 12 V para el relé de 12 V. Pulsa **Ejecutar**. El relé salta y el LED se enciende.

## tip:match-coil

Selecciona la **Fuente de CC** y ajusta su **Tensión** para que coincida con la bobina del relé. Pulsa **Ejecutar**.

## hint:needs-relay

Arrastra un relé del cajón de **Piezas** a la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:coil1-not-to-plus

El pin C1 del relé debe compartir columna con el cable rojo.

## hint:coil2-not-to-minus

El pin C2 del relé debe compartir columna con el cable negro.

## hint:com-not-to-plus

El pin COM del relé debe compartir columna con el cable rojo.

## hint:no-not-to-lamp

El pin NO del relé debe compartir columna con la pata libre de la resistencia.

## hint:coil-current

La corriente de la bobina aún no es correcta.

## hint:coil-weak

Casi no pasa corriente por la bobina. ¿Está la bobina entre los cables rojo y negro?

## hint:lamp-current

La corriente del LED aún no es correcta.

## hint:lamp-dark

El LED está apagado, así que el relé no ha saltado. Ajusta la tensión de la **Fuente de CC** para que coincida con la bobina del relé.

## deeper:coil-voltages

La bobina de un relé funciona como una resistencia. La bobina de un relé de 5 V es de unos 70 Ω, así que consume unos 70 mA a 5 V. Una bobina de 12 V es de unos 400 Ω y consume 30 mA. Una bobina de 24 V es de unos 1600 Ω y consume 15 mA. Un relé necesita unas tres cuartas partes de la tensión de su bobina para atraer, y suelta a alrededor de una décima parte.
