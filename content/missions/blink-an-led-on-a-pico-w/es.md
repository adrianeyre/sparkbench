## title

Parpadear un LED en una Pico W

## summary

Una placa estilo Pico W tiene wifi, y su propio LED pequeño cuelga del chip wifi. Conecta un segundo LED al pin GP15 y mira cómo se turnan los dos.

## complete

Los dos LED se turnan. El Programa de la Pico W pone su propio LED y el pin GP15 en sentidos opuestos cada medio segundo. El LED propio no tiene número de pin: está en el chip wifi, así que MicroPython lo llama Pin("LED"). Tu LED necesita una resistencia, porque un pin no puede limitar su propia corriente.

## step:add-led

La **placa estilo Pico W** está en el **Banco** con su Programa cargado. Selecciónala y lee el Programa. Añade una **resistencia** desde el pin **GP15** hasta la pata larga (el ánodo) de un **LED**. Pon la pata corta del LED en la columna del pin **GND** de la placa. Pulsa **Pista** para ver dónde van.

## step:run

Pulsa **Ejecutar**. Mira tu LED y el pequeño de la placa. Se turnan.

## tip:run

Pulsa **Ejecutar** y mira cómo se turnan los dos LED.

## hint:needs-led

Arrastra un **LED** desde el cajón **Piezas**.

## hint:needs-resistor

Arrastra una **resistencia** desde el cajón **Piezas**.

## hint:led-not-wired

La resistencia y el LED deben formar un solo camino desde el pin **GP15** de la placa hasta su pin **GND**. La pata larga del LED (el ánodo) debe mirar hacia la resistencia.

## hint:led-dark

Pulsa **Ejecutar** y espera un segundo. El LED brilla mientras la placa mantiene GP15 en alto.

## deeper:why-resistor

Un pin de la placa da 3,3 V. Un LED rojo consume unos 2 V, así que la resistencia toma el resto:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Es lo bastante brillante y seguro. Un pin no puede dar mucho más de 12 mA, así que la resistencia también protege la placa.
