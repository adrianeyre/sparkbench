## title

Cómo funciona un termostato

## summary

Un termostato apaga una estufa cuando ya hace bastante calor, y la vuelve a encender cuando se enfría.

## overview

Una estufa sola se calienta cada vez más. Un **termostato** lo impide. Es un interruptor que siente la temperatura.

Dentro hay una **lámina bimetálica**: dos metales pegados. Un metal crece más que el otro con el calor, así que la lámina se dobla. Cuando se dobla lo bastante, separa los contactos y la estufa se apaga. Cuando se enfría, se endereza y los contactos se cierran de nuevo.

Así la estufa se enciende y se apaga, y la temperatura se queda cerca de la **temperatura fijada**.

## components

- **Red eléctrica**: 230 V de corriente alterna, con fase marrón y neutro azul.
- **Termostato**: fijado en 60 °C. Está sobre la resistencia, así que siente su temperatura.
- **Resistencia calefactora**: 1000 W. Sola llegaría a 100 °C.

## circuit

Pulsa **Ejecutar** y selecciona la resistencia calefactora. Mira cómo sube su temperatura.

Cerca de 60 °C el termostato se abre con un clic y la resistencia se enfría un poco. Luego se cierra y la resistencia vuelve a calentarse. Selecciona el termostato para ver sus contactos.

Cambia su **Temperatura fijada** a 40 °C. Ahora la resistencia se estabiliza cerca de 40 °C.

## maths

La resistencia se calienta rápido al principio y luego más despacio. Si se quedara encendida, llegaría a {{ heater.maxTemperature : °C }}. Tras un tiempo t está a:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ es su **tiempo de calentamiento**, {{ heater.warmUpTime : s }}. El termostato se abre en la temperatura fijada más medio diferencial, y se cierra en ella menos medio diferencial:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

La separación entre los dos puntos de cambio se llama **diferencial**, o histéresis. Sin ella, los contactos vibrarían muchas veces por segundo justo en la temperatura fijada y se gastarían. Una separación mayor da menos clics pero más vaivén de temperatura. Los termostatos de habitación usan unos 0,5 °C; el de un horno puede usar 10 °C.
