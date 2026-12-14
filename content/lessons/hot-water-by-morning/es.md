## title

Agua caliente por la mañana

## summary

Un interruptor horario enciende el termo por la noche, para que el agua esté caliente al despertar.

## overview

Muchas casas calientan el agua en un depósito con un **termo eléctrico**: una gran resistencia calefactora dentro del agua.

La electricidad puede ser más barata de noche. Así que un **interruptor horario** enciende el termo de madrugada y lo apaga antes de la mañana. El depósito mantiene el agua caliente hasta que la necesitas.

Un interruptor horario es un reloj con contactos. Los cierra a su **hora de encendido** y los abre a su **hora de apagado**, cada día.

## components

- **Red eléctrica**: 230 V de corriente alterna.
- **Interruptor horario**: se enciende a los 5 segundos y se apaga a los 25 segundos.
- **Resistencia calefactora**: 3000 W, como la de un termo. Calienta el agua a 80 °C.

## circuit

Pulsa **Ejecutar**. El reloj de la simulación empieza a medianoche. Aquí cada segundo hace de un tiempo mucho más largo de una noche real.

Durante los primeros 5 segundos el agua sigue fría. Luego el interruptor horario se cierra y el agua se calienta. A los 25 segundos se abre y el agua se enfría poco a poco.

Selecciona el interruptor horario y cambia sus horas **Se enciende a** y **Se apaga a**.

## maths

El termo está encendido durante:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Un termo de 3000 W usa 3 kW. En energía, son 3 kWh por cada hora encendido:

$$ E = P × t $$

## deeper:off-peak

Las tarifas nocturnas cobran menos por la electricidad usada de noche, cuando hay poca demanda. El interruptor horario suele ponerse para unas horas antes del amanecer. Un depósito bien aislado pierde solo unos grados al día, así que el agua calentada a las 4 de la mañana sigue caliente por la tarde. Muchos depósitos tienen también un termostato que apaga la resistencia cuando el agua llega a unos 60 °C.
