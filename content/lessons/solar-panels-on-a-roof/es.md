## title

Paneles solares en el tejado

## summary

Un panel en el tejado alimenta un inversor, que hace funcionar las lámparas de una casa. El panel debe dar más potencia de la que usan.

## overview

Los paneles solares de un tejado miran al sol. Cada uno da hasta unos 300 W a pleno sol. Un **inversor** convierte su continua en corriente alterna de red para la casa.

El inversor no es perfecto. Pierde algo de potencia en forma de calor y usa un poco para funcionar. Así que los paneles deben dar más de lo que usan las lámparas y lo demás.

Si el sol se esconde tras una nube, los paneles dan menos. Las casas reales están conectadas también a la red, que pone la diferencia.

## components

- **Panel solar**: 300 W a pleno sol.
- **Inversor**: rinde un 90 %, y usa 10 W él mismo.
- **Dos lámparas**: una de 100 W en la cocina y otra de 60 W en el pasillo.

## circuit

Pulsa **Ejecutar**. Las dos lámparas se encienden. Selecciona el panel solar para ver su tensión y su corriente.

Baja despacio su **Luz del sol**. Al principio las lámparas siguen encendidas. Cuando el panel ya no puede dar bastante potencia, su tensión cae y el inversor se para.

## maths

Las lámparas usan {{ kitchen.wattage + hall.wattage : W }}. El inversor añade 10 W y rinde un 90 %, así que el panel debe dar:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

El simulador mide {{ P(panel) }} del panel.

## deeper:mppt

Un panel da su máxima potencia a una tensión concreta, unos 31 V aquí: su punto de máxima potencia. Los inversores solares reales mueven sin parar su tensión de entrada para encontrar ese punto cuando cambia la luz. Se llama seguimiento del punto de máxima potencia, o MPPT. En un tejado los paneles suelen conectarse en cadenas de diez o más, así que el inversor ve varios cientos de voltios.
