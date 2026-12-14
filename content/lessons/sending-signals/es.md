## title

Enviar señales

## summary

Una placa envía un mensaje en destellos de luz infrarroja y otra lo lee.

## overview

Un mando de televisión no tiene cable hasta el televisor. Envía su mensaje como destellos de **luz infrarroja**. Tú no la ves, pero el televisor sí.

Los destellos no son al azar. Forman un patrón de pausas cortas y largas. Es un código. El emisor crea el código y el receptor lo lee de vuelta. Los dos deben ponerse de acuerdo en el código. Los mandos suelen usar uno llamado **NEC**.

El receptor es una pieza pequeña con un sensor y un chip en uno. Ignora la luz constante y escucha el patrón. Envía el resultado limpio a un pin de una placa.

## components

- **Pila**: 9 V, para las dos placas.
- **Placa emisora**: un microcontrolador con un Programa. Envía las teclas 1, 2 y 3, una por segundo.
- **Resistencia**: 220 Ω, para proteger el LED infrarrojo.
- **LED infrarrojo**: envía los destellos.
- **Receptor IR**: lee los destellos.
- **Placa receptora**: un segundo microcontrolador. Su Programa lee cada mensaje y cambia el LED.
- **LED y resistencia**: amarillo, con 330 Ω.

## circuit

Pulsa **Ejecutar** y abre el **Monitor Serie** de la placa receptora. Una vez por segundo muestra una tecla nueva: 12, 24 y 94.

Cada vez, el LED amarillo cambia. Ningún Cable une las señales de las dos placas. El mensaje cruza el hueco como luz.

Selecciona cada placa para leer su Programa. Pon el LED infrarrojo al revés y no pasará nada.

## maths

El LED infrarrojo tiene unos 1,2 V entre sus extremos. La resistencia se queda con el resto del pin de 5 V:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

El código se envía a unos 38 000 destellos por segundo. Es la **portadora**. El receptor solo escucha esa frecuencia. Así que ni una lámpara ni el sol lo engañan.

Un mensaje NEC tiene 32 bits. Cada bit dura de 1,1 a 2,2 ms. Así que un mensaje dura unos {{ 32 * 0.00169 : s }}.

## deeper:other-ways

La luz es solo una forma de enviar una señal. Dos placas también pueden hablar por cables. Se llama **serie**, con un cable para cada dirección. La radio lo hace sin cables y sin línea de visión. Todas hacen el mismo trabajo. Un emisor convierte un mensaje en un patrón y un receptor convierte el patrón de nuevo en mensaje.
