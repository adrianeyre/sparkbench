## title

Una lámpara solar

## summary

Un panel solar convierte la luz del sol en electricidad. Un inversor la convierte en corriente de red para una lámpara.

## overview

Un **panel solar** está hecho de muchas **células solares**. Cada célula convierte la luz en una pequeña tensión continua, de medio voltio más o menos. Sesenta en fila dan unos 30 V.

Una lámpara de red necesita corriente alterna, no continua. Un **inversor** convierte la continua en corriente alterna de red.

A pleno sol, el panel da mucha potencia y la lámpara se enciende. Pero cuando el sol se pone, el panel no da nada y la lámpara se apaga. Ese es el problema de la energía solar.

## components

- **Panel solar**: 100 W a pleno sol.
- **Inversor**: entra continua, sale corriente alterna de red. Necesita al menos 21,6 V para arrancar.
- **Lámpara**: 25 W.

## circuit

Pulsa **Ejecutar**. A pleno sol, el inversor arranca y la lámpara se enciende.

Selecciona el panel solar y baja su **Luz del sol** a 0, como si llegara la noche. La tensión del panel cae, el inversor se para y la lámpara se apaga.

## maths

La potencia del panel es su tensión por su corriente:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

El inversor pierde algo de potencia en forma de calor, así que el panel debe dar más de lo que usa la lámpara.

## deeper:garden-lights

Una luz solar de jardín resuelve el problema de la noche con una batería. De día, su pequeño panel carga la batería. Cuando un sensor de luz ve que está oscuro, un pequeño circuito enciende un LED, que funciona con la batería toda la noche. Los LED necesitan solo unas centésimas de vatio, así que basta un panel diminuto.
