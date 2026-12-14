## title

Fallos en lámparas de sensor

## summary

Cada sensor enciende un LED en reposo. Un error lo ha impedido. Encuentra el error en cada circuito.

## question:ldr-lamp-backwards

El GL5516 deja pasar corriente con luz de habitación, pero el LED sigue apagado. ¿Qué está mal?

## hint:ldr-lamp-backwards

Comprueba hacia qué lado mira el LED.

## explain:ldr-lamp-backwards

El LED está al revés, así que bloquea la corriente.

## question:ldr-lamp-huge-resistor

El LED está demasiado tenue para verse. ¿Qué pieza tiene el valor equivocado?

## hint:ldr-lamp-huge-resistor

Lee el valor de la resistencia.

## explain:ldr-lamp-huge-resistor

La resistencia es de 10 MΩ, demasiado grande. Unos 330 Ω dejan que el LED se encienda con el LDR a luz de habitación.

## question:ntc-loose

El LED sigue apagado. ¿Qué pieza está en el sitio equivocado?

## hint:ntc-loose

Comprueba las dos patas del termistor.

## explain:ntc-loose

Una pata del termistor está en una fila aparte, así que el lazo está roto.

## question:heat-led-backwards

El módulo interruptor térmico mantiene OUT en bajo en una habitación fría, así que el LED debería encenderse. Sigue apagado. ¿Qué está mal?

## hint:heat-led-backwards

Comprueba hacia qué lado mira el LED.

## explain:heat-led-backwards

El LED está al revés, así que bloquea la corriente.

## question:gas-ground-loose

Con aire limpio el módulo sensor de gas mantiene OUT en bajo, así que el LED debería encenderse. Sigue apagado. ¿Qué está mal?

## hint:gas-ground-loose

Comprueba el pin GND del módulo.

## explain:gas-ground-loose

El pin GND del módulo está en una fila aparte. OUT no tiene camino a tierra, así que no pasa corriente por el LED.

## question:water-out-loose

Con las placas secas el módulo sensor de agua mantiene OUT en bajo, así que el LED debería encenderse. Sigue apagado. ¿Qué está mal?

## hint:water-out-loose

Sigue el pin OUT del módulo hasta el LED.

## explain:water-out-loose

El pin OUT del módulo está en una fila aparte. No se une a nada, así que no llega corriente al LED.
