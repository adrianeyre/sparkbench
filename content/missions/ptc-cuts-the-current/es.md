## title

Un PTC recorta la corriente

## summary

Un termistor PTC hace lo contrario que un NTC: aumenta su resistencia al calentarse. Úsalo para proteger un LED.

## complete

Tu protección funciona. Un PTC frío es solo de 1 kΩ, así que el LED toma unos 5 mA. Cuando el PTC se calienta hasta 100 °C, su resistencia sube a más de 5 kΩ y la corriente baja a unos 1 mA. Así protege un PTC un circuito: más calor significa menos corriente, así que se enfría otra vez.

## step:add-ptc

Añade un **termistor PTC**. Una pata va junto al cable rojo y la otra junto a la resistencia de 470 Ω. Pulsa **Ejecutar**. Está frío, así que el LED brilla.

## step:heat-it

Selecciona el PTC y sube la **Temperatura** a 100 °C. Su resistencia sube, así que la corriente del LED baja de 2 mA.

## tip:heat-it

Selecciona el termistor PTC y luego desliza la **Temperatura** hacia arriba mientras el Circuito está en marcha.

## hint:needs-ptc

Arrastra un **termistor PTC** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:ptc-not-in-loop

El PTC, la resistencia y el LED deben formar un solo lazo desde el cable rojo hasta el cable negro.

## hint:led-glow

La corriente del LED todavía no es la correcta.

## hint:led-dim

El LED está tenue o apagado. Comprueba que el PTC esté en el lazo y no sea un Cable.

## hint:led-weak

La corriente del LED todavía no es lo bastante baja.

## hint:ptc-still-cool

La corriente sigue alta. Selecciona el PTC y sube la **Temperatura** a 100 °C.

## deeper:ptc-fuse

Muchas piezas PTC son fusibles rearmables. Demasiada corriente las calienta, su resistencia se dispara y la corriente baja a un hilillo. Cuando la avería desaparece y la pieza se enfría, vuelve a funcionar. El PTC simulado aquí sube de 1 kΩ a 25 °C a unos 5 kΩ a 100 °C.
