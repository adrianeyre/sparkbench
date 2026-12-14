<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **CD4051** es un multiplexor analógico: un conmutador giratorio electrónico con ocho posiciones. Tres líneas de dirección, A, B y C, eligen uno de los canales 0 a 7 y lo unen a COM. Las señales pasan en ambos sentidos, así que puede compartir un pin analógico entre ocho potenciómetros o sensores, o enviar una señal a uno de ocho sitios.

Es un chip de 16 pines que funciona de 3 a 18 V entre VDD y VSS. INH en alto apaga todos los interruptores. VEE es la tensión más baja que puede alcanzar una señal; únelo a VSS para señales entre 0 V y VDD. Cada interruptor tiene unos cien ohmios cuando está activo, así que sirve para tensiones y corrientes pequeñas, no para motores ni lámparas potentes.

Para leer un canal, pon A, B y C en su número en binario, espera un momento a que cambie el interruptor y luego lee COM.
