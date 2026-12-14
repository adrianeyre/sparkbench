## title

Enciende una barra de LED

## summary

Una barra de LED son diez LED en una sola carcasa. Enciende algunos para hacer un medidor de nivel.

## complete

Cuatro de los diez segmentos brillan como un medidor al 40 %. Cada segmento es su propio LED con su propia resistencia. Un microcontrolador o una cadena de comparadores puede encender más o menos segmentos a medida que sube una señal.

## step:add-bar

Añade la **barra de LED** atravesando el centro de la placa. Une las diez patas del lado **−** (pines 11 a 20) al cable negro. Son los cátodos. Todavía no se enciende nada.

## step:light-two

Añade dos **resistencias** desde el cable rojo hasta las patas de los segmentos **1** y **2** (pines 1 y 2). Pulsa **Ejecutar**. Se encienden dos segmentos.

## step:light-four

Añade dos **resistencias** más para los segmentos **3** y **4**. Pulsa **Ejecutar**. Se encienden cuatro segmentos, como un medidor al 40 %.

## hint:needs-bar

Arrastra la barra de LED desde el cajón **Piezas** hasta la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:cathode-not-to-minus

Conecta las patas de cátodo del lado − (pines 11 a 20) al cable negro.

## hint:needs-resistors

Necesitas dos resistencias. Arrástralas desde el cajón **Piezas**.

## hint:one-not-joined

Una resistencia debe compartir columna con la pata del segmento 1.

## hint:two-not-joined

Una resistencia debe compartir columna con la pata del segmento 2.

## hint:segment-current

Los segmentos todavía no reciben una corriente segura.

## hint:dark

No circula corriente. ¿Cada resistencia une + con una pata de segmento?

## hint:needs-four

Necesitas cuatro resistencias en total.

## hint:three-not-joined

Una resistencia debe compartir columna con la pata del segmento 3.

## hint:four-not-joined

Una resistencia debe compartir columna con la pata del segmento 4.

## hint:more-current

Los segmentos nuevos no reciben una corriente segura.

## hint:more-dark

Un segmento nuevo está apagado. ¿Cada resistencia une + con su pata?

## deeper:ten-leds

El segmento n tiene su ánodo en el pin n y su cátodo en el pin 21 − n, así que los pines van en anillo. Cada segmento es un LED aparte, por eso cada uno necesita su propia resistencia. 5 V menos unos 2 V dejan 3 V, y 3 V ÷ 220 Ω son unos 14 mA por segmento.
