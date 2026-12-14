## title

Conmutar cargas grandes

## summary

Una señal pequeña acciona un relé, y el relé conmuta una carga aparte.

## overview

Un pin o un botón solo puede dar poca corriente. Una lámpara, un motor o una estufa necesitan mucha más. Por eso usamos un **interruptor que controla otro circuito**.

Hay dos maneras principales.

- Un **transistor** no tiene piezas móviles. Es rápido y pequeño. Pero deja pasar la corriente en un solo sentido y tiene una pequeña caída de tensión.
- Un **relé** es una bobina que tira de un contacto metálico. Dentro tiene un interruptor de verdad. Mantiene la carga separada de la señal. Es más lento y hace clic.

Aquí un transistor conmuta la bobina del relé. Los contactos del relé conmutan entonces las luces. Muestra las dos ideas trabajando juntas.

## components

- **Fuente de CC**: 5 V.
- **Pulsador**: la señal pequeña.
- **Resistencia de base**: 4,7 kΩ.
- **Transistor NPN**: conmuta la bobina del relé.
- **Relé**: la bobina tira de un contacto. COM es el contacto central. NC está cerrado en reposo. NO se cierra cuando la bobina está activada.
- **Diodo de rueda libre**: a través de la bobina, para atrapar el pico.
- **Dos LED**: rojo en NC y verde en NO. Cada uno lleva una resistencia de 330 Ω.

## circuit

Pulsa **Ejecutar**. El relé está en reposo, así que la luz roja está encendida.

Mantén pulsado el botón. El transistor se activa, la bobina recibe corriente y el contacto cambia. El rojo se apaga y el verde se enciende.

Suéltalo. El relé vuelve atrás y el rojo regresa. Quizá veas cómo el diodo atrapa el pico.

## maths

El botón solo tiene que llevar la corriente de base:

$$ I_B = (V − 0.7) / R_B $$

Eso es unos {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. La bobina toma mucho más, unos 70 mA. El transistor cubre la diferencia.

Los contactos del relé pueden llevar hasta 10 A. Así, una pulsación pequeña conmuta una carga muchas veces mayor de lo que el botón podría soportar. El circuito de la carga también tiene su propio camino, aparte de la bobina.

## deeper:thyristor

Un **tiristor** es un interruptor que se enclava. Un pequeño pulso lo activa y se queda activado hasta que la corriente se detiene. Se usa para cargas grandes, como los reguladores de luz de la red. Este simulador aún no tiene tiristor, así que aquí lo hace un relé o un transistor.
