<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ISD1820** es una grabadora de voz en una pequeña placa. Mantén **REC** en HIGH y grabará lo que oiga su micrófono, hasta 10 segundos. Luego un flanco de subida en **PLAYE** reproduce el mensaje entero una vez, y **PLAYL** lo reproduce mientras se mantenga en HIGH. **FT** (paso directo) envía el micrófono directamente al altavoz, como un diminuto sistema de megafonía. El mensaje se queda en la memoria del chip cuando se va la corriente.

La placa tiene una tira de seis pines (VCC, GND, REC, PLAYE, PLAYL y FT), el micrófono redondo, tres botones que hacen lo mismo que los pines REC, PLAYE y PLAYL, un LED rojo que se enciende mientras graba y dos pines para su pequeño altavoz de 8 Ω. Funciona de 3 a 5 V. Cada pin de control tiene una resistencia pull-down interna, así que lo activa un pulsador a VCC o un pin de salida de una placa.

En el Banco, lo que oye el micrófono es su estímulo **Sonido en el micrófono**: el tono del sonido que tiene delante. Muévelo mientras REC está pulsado y la grabación sigue tus cambios. Va bien para timbres que hablan, tarjetas de felicitación, juguetes y recordatorios hablados.
