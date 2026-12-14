## title

Una pila que se cansa

## summary

Un portapilas enciende un LED. Mira qué le pasa al brillo cuando la pila se va agotando.

## complete

El LED se atenuó al caer la tensión. Las pilas y baterías empiezan con su tensión completa y van bajando poco a poco al usarse. Cualquier batería se comporta así: AA, AAA, 18650, LiPo o de plomo-ácido. El portapilas es el par rojo + y − que alimenta la placa.

## step:add-lamp

Un portapilas con cuatro pilas **AA** alimenta la placa. Añade una **resistencia** y un **LED rojo**, uno tras otro, del raíl + al raíl −. Pon la resistencia en 470 Ω. Coloca la pata larga del LED junto a la resistencia. Pulsa **Ejecutar**.

## step:run-down

Ahora deja que la pila se agote. Selecciona la pila y pon su **Tensión** en 4,5 V, como si estuviera casi plana. Pulsa **Ejecutar**. El LED brilla menos. Cualquier batería puede agotarse así, ya sea una **AA**, una **LiPo** o una de **plomo-ácido**.

## tip:run-down

Selecciona la pila, pon la **Tensión** en 4,5 V y pulsa **Ejecutar**.

## hint:needs-resistor

Arrastra una **resistencia** del cajón de **Piezas** a la placa.

## hint:needs-led

Arrastra un **LED** del cajón de **Piezas** a la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:battery-voltage

La pila debería dar unos 6 V. Selecciónala y comprueba que su **Tensión** ha vuelto al valor inicial.

## hint:led-current

La corriente del LED no es correcta. ¿Está la resistencia en 470 Ω?

## hint:led-dark

El LED está apagado. ¿Está en el sentido correcto, con la resistencia en serie?

## hint:led-too-bright

Pasa demasiada corriente por el LED. ¿Está la resistencia en 470 Ω?

## hint:battery-sag

Selecciona la pila y pon su **Tensión** en 4,5 V.

## hint:battery-full

La pila sigue llena. Baja su **Tensión** a 4,5 V.

## hint:led-dimmer

La corriente del LED no es correcta. ¿Sigue la resistencia en 470 Ω?

## hint:led-still-bright

El LED sigue brillando mucho. Baja la **Tensión** de la pila a 4,5 V.

## deeper:voltage-and-size

Las pilas se suman cuando las unes en fila. Cada AA da 1,5 V, así que cuatro dan 6 V y ocho dan 12 V. Una pila más grande, como una D, sigue siendo de 1,5 V. Simplemente dura más, porque guarda más energía.

## deeper:ohms-law

La resistencia recibe la tensión de la pila menos los 2 V del LED. Con 6 V son 4 V, así que 4 ÷ 470 da unos 8,5 mA. Con 4,5 V es 2,5 ÷ 470, unos 5 mA.
