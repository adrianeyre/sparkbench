## title

Elige un sensor de luz

## summary

Una LDR deja pasar más corriente cuanto más brillante es la luz. Usa cualquier LDR para hacer que un LED brille de día.

## complete

Tu LDR funciona como un interruptor de luz. A oscuras tiene una resistencia muy alta, así que casi no llega corriente al LED. Con mucha luz su resistencia baja a unos pocos cientos de ohmios, y el LED brilla. Una GL5516 y una GL5539 hacen el mismo trabajo, pero la GL5539 empieza con una resistencia más alta.

## step:add-ldr

Añade una **LDR**. Sirve cualquiera: el **Sensor de luz (LDR)**, la **LDR (GL5516)** o la **LDR (GL5539)**. Una pata va junto al cable rojo y la otra junto a la resistencia de 330 Ω. Pulsa **Ejecutar**, luego selecciona la LDR y pon su **Nivel de luz** en 1 lx, como si fuera de noche. El LED sigue apagado.

## step:shine-light

Ahora es de día. Selecciona la LDR y sube su **Nivel de luz** a 1000 lx. El LED brilla.

## tip:shine-light

Selecciona la LDR y luego desliza el **Nivel de luz** hacia arriba mientras el Circuito está en marcha.

## hint:needs-ldr

Arrastra una **LDR** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:ldr-not-in-loop

La LDR, la resistencia y el LED deben formar un solo lazo desde el cable rojo hasta el cable negro. Pon una pata de la LDR junto al cable rojo y la otra junto a la resistencia.

## hint:led-dark

El LED está encendido, pero debería estar apagado. Selecciona la LDR y pon el **Nivel de luz** en 1 lx.

## hint:too-bright

El LED está encendido, pero debería estar apagado. Selecciona la LDR y pon el **Nivel de luz** en 1 lx.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:still-dark

El LED sigue apagado. Selecciona la LDR y sube el **Nivel de luz** mientras el Circuito está en marcha.

## deeper:ldr-curve

Una LDR es un trozo de material cuya resistencia baja a medida que más luz libera más portadores de carga. La caída es pronunciada: diez veces más luz reduce la resistencia unas tres o cuatro veces. Una GL5516 tiene unos 7 kΩ a 10 lx. Una GL5539 tiene unos 50 kΩ a 10 lx, así que necesita más luz antes de que el LED brille.
