## title

Una incubadora a 37 °C

## summary

Los huevos necesitan estar a 37 °C para eclosionar. Un termostato mantiene una pequeña resistencia justo ahí.

## overview

Una gallina se sienta sobre sus huevos para mantenerlos a unos 37 °C. Una **incubadora** hace el mismo trabajo con una resistencia y un termostato.

La resistencia es pequeña: solo 100 W. Sola calentaría la caja a 60 °C, demasiado. El termostato la apaga justo por encima de 37 °C y la enciende justo por debajo.

El diferencial del termostato también es pequeño, 1 °C, así que los huevos se quedan a menos de un grado de 37 °C.

## components

- **Red eléctrica**: 230 V de corriente alterna.
- **Termostato**: fijado en 37 °C, con un diferencial de 1 °C.
- **Resistencia calefactora**: 100 W. Se calienta rápido y luego el termostato la mantiene.

## circuit

Pulsa **Ejecutar** y selecciona la resistencia calefactora. Se calienta hasta 37 °C y luego se queda muy cerca.

Selecciona el termostato y mira cómo se abren y se cierran sus contactos. Cada vez que se abren, la resistencia se enfría un poco. Cada vez que se cierran, vuelve a calentarse.

Haz mayor el **Diferencial** del termostato. La temperatura oscila más, pero hace clic menos veces.

## maths

El termostato mantiene la resistencia entre:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

La resistencia es de {{ heater.power : W }}. Solo está encendida parte de cada ciclo, así que su potencia media es menor.

## deeper:duty-cycle

La parte del tiempo en que la resistencia está encendida se llama ciclo de trabajo. Cerca de 37 °C se calienta hacia 60 °C pero se enfría hacia 20 °C, así que está encendida unas 17 partes de cada 40: más o menos el 40 % del tiempo. La potencia media es entonces de unos 40 W. Las mejores incubadoras usan un control proporcional que ajusta la potencia suavemente en lugar de encender y apagar.
