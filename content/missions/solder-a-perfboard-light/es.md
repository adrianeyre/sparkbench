## title

Soldar una luz en una placa perforada

## summary

Una placa perforada no tiene conexiones ocultas. Suelda una resistencia y un LED en ella, une sus Pads y enciende el LED.

## complete

Tu LED brilla. En una placa perforada nada está unido hasta que lo unes tú. Las uniones de soldadura fijan cada pata a su Pad. Los puentes de soldadura unen un Pad con el siguiente. La corriente fue de la batería, por la resistencia y el LED, y volvió.

## step:solder-resistor

Una **placa perforada** es una placa de Pads de cobre. A diferencia de una protoboard, ningún Pad está unido por dentro. El cable rojo de la batería termina en el Pad **b1**. La resistencia está sobre los Pads **a1** y **a5**.

Selecciona la resistencia y pulsa **Soldar** para fijar las dos patas. Luego elige la herramienta **Puente de soldadura** y haz clic en el Pad **b1** y después en el Pad **a1**. Eso une el cable rojo con la resistencia. Pulsa **Puente de soldadura** otra vez para parar.

## tip:solder-resistor

Selecciona la resistencia, pulsa **Soldar** y luego usa la herramienta **Puente de soldadura** para unir el Pad b1 con el Pad a1.

## step:join-led

El LED está sobre los Pads **a6** y **a7**. Su pata larga (el ánodo) está en **a6**. Selecciona el LED y pulsa **Soldar**. Luego usa la herramienta **Puente de soldadura** para unir el Pad **a5** con el Pad **a6**. La resistencia ahora alimenta el LED.

## tip:join-led

Selecciona el LED, pulsa **Soldar** y luego usa la herramienta **Puente de soldadura** para unir el Pad a5 con el Pad a6.

## step:close-loop

Queda un cable: el cable negro de la batería termina en el Pad **b7**. Usa la herramienta **Puente de soldadura** para unir el Pad **a7** con el Pad **b7**. Eso cierra el lazo.

## tip:close-loop

Usa la herramienta **Puente de soldadura** para unir el Pad a7 con el Pad b7.

## step:run-it

Pulsa **Ejecutar**. El LED debería brillar. A un LED le va bien una corriente entre 5 y 20 mA.

## tip:run-it

Pulsa **Ejecutar**. Si no brilla, comprueba que cada pata esté soldada.

## hint:resistor-not-joined

El cable rojo debe llegar a la resistencia. Suelda las dos patas de la resistencia y luego haz un puente del Pad b1 al Pad a1.

## hint:led-not-joined

La resistencia y el LED deben estar unidos. Suelda las patas del LED y luego haz un puente del Pad a5 al Pad a6.

## hint:loop-not-closed

El lazo aún no está cerrado. Haz un puente del Pad a7 al Pad b7 y comprueba que la pata corta del LED esté soldada.

## hint:led-current

La corriente por el LED aún no está en el rango seguro.

## hint:led-dark

Casi no fluye corriente. Pulsa **Ejecutar** y comprueba que cada pata esté soldada.

## hint:too-bright

Fluye demasiada corriente. Selecciona la resistencia y elige un valor mayor, como 470 Ω.

## deeper:why-solder

En una protoboard, clips elásticos sujetan cada pata y unen los agujeros en una tira. Es rápido, pero no dura. En una placa perforada, la soldadura fundida es pegamento y cable a la vez. Una unión sujeta una pata a su Pad para siempre, y un puente lleva corriente de un Pad al siguiente.

La soldadura es una mezcla de metales que se funde a poco calor. Fluye sobre el cobre y se endurece. Una buena unión es brillante. Una opaca y abultada puede no conducir corriente, lo que se llama una soldadura fría.
