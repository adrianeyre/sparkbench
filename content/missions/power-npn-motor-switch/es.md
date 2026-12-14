## title

Interruptor de motor con transistor de potencia

## summary

Un transistor NPN de potencia puede llevar la corriente que necesita un motor. Usa uno para hacer funcionar un motor.

## complete

Tu motor funciona. Una corriente pequeña por la resistencia de base deja pasar una corriente mucho mayor por el motor. Un TIP31C, un TIP41C, un MJE3055 o un BD139 harían este trabajo. El diodo atrapa el pico que hace el motor al detenerse.

## step:add-transistor

Añade un **transistor NPN de potencia**. Un **TIP31C** es un buen comienzo. Un **TIP41C**, **MJE3055** o **BD139** también sirve. Su emisor (E) va al cable negro. Su base (B) va junto a la resistencia de 470 Ω. Su colector (C) va junto a la pata inferior del motor.

## step:add-button

Añade un **pulsador** desde el cable rojo hasta la resistencia de 470 Ω. Pulsa **Ejecutar** y manténlo con **Mantener pulsado**. El motor gira.

## hint:needs-transistor

Arrastra un transistor NPN de potencia desde el cajón **Piezas**. Un TIP31C es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:emitter-not-to-minus

El emisor (E) debe compartir columna con el cable negro, para que quede unido a −.

## hint:base-not-to-resistor

La base (B, la pata del medio) debe compartir columna con la resistencia de 470 Ω.

## hint:collector-not-to-motor

El colector (C) debe compartir columna con la pata inferior del motor.

## hint:needs-button

Arrastra un pulsador desde el cajón **Piezas**.

## hint:motor-current

La corriente del motor aún no es correcta.

## hint:motor-off

El motor no funciona. Mantén el botón con **Mantener pulsado**. Comprueba que el botón une el cable rojo con la resistencia de 470 Ω.

## deeper:tab

Los transistores de potencia tienen una lengüeta metálica. Se lleva el calor. Un motor puede consumir un amperio o más, y un pequeño transistor TO-92 se quemaría. Un TIP31C lleva 3 A, un TIP41C 6 A y un MJE3055 10 A.
