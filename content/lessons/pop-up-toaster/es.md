## title

La tostadora que salta

## summary

Un corte apaga la tostadora una vez, cuando la tostada está lista, y se queda apagado.

## overview

Una tostadora no mantiene caliente tu tostada. La calienta una vez, se para y la hace saltar.

Así que su interruptor es un **corte**, no un termostato normal. Se abre una vez cuando se calienta lo bastante y luego se queda abierto. No se cierra otra vez cuando la tostadora se enfría. Tienes que bajar la palanca de nuevo para la siguiente rebanada.

Los hervidores funcionan igual. El vapor toca un disco bimetálico que salta y apaga el hervidor.

## components

- **Red eléctrica**: 230 V de corriente alterna.
- **Termostato**: su **Acción** está en **Cortar una vez**, a 150 °C.
- **Resistencia calefactora**: 1000 W. Sola llegaría a 250 °C.

## circuit

Pulsa **Ejecutar** y selecciona la resistencia calefactora. Se calienta rápido.

A 150 °C el corte se abre. La resistencia empieza a enfriarse y el corte se queda abierto, incluso cuando ya está fría. Selecciona el termostato para ver sus contactos.

Pulsa **Ejecutar** otra vez para la siguiente rebanada.

## maths

Si se quedara encendida, la resistencia llegaría a {{ heater.maxTemperature : °C }}. Corta a {{ thermostat.setTemperature : °C }}. El tiempo que tarda es:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Con un tiempo de calentamiento τ de {{ heater.warmUpTime : s }}, son unos {{ heater.warmUpTime * 0.83 : s }}. Sube la temperatura fijada para una tostada más dorada.

## deeper:real-toasters

Muchas tostadoras reales usan un temporizador, no un termostato. Un pequeño condensador se carga a través de una resistencia; cuando llega a cierta tensión, un electroimán suelta la palanca y la tostada salta. El mando de tostado cambia la resistencia, y con ella el tiempo. Las tostadoras antiguas usaban una lámina bimetálica calentada por su propia resistencia pequeña.
