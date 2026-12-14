## title

Puertas Schmitt y búferes

## summary

Predice la salida de puertas Schmitt, búferes y un conversor de nivel.

## question:not-ls04

Una puerta NOT 74LS04 a 5 V tiene su entrada en bajo y alimenta una carga de 1 kΩ. ¿Aproximadamente qué corriente circula por la carga?

## explain:not-ls04

Bajo a la entrada da alto a la salida. La salida de la 74LS actúa como 100 Ω en serie con 5 V, así que la corriente es 5 V ÷ 1100 Ω, unos 4,5 mA.

## question:schmitt-hct14

Un inversor Schmitt 74HCT14 a 5 V tiene su entrada en bajo. ¿Qué voltaje hay en su salida, con una carga de 10 kΩ?

## explain:schmitt-hct14

Un inversor Schmitt sigue invirtiendo su entrada. Bajo a la entrada da alto a la salida: unos 5 V.

## question:schmitt-ls14

Un inversor Schmitt 74LS14 a 5 V tiene su entrada en bajo y alimenta una carga de 1 kΩ. ¿Aproximadamente qué corriente circula por la carga?

## explain:schmitt-ls14

Bajo a la entrada da alto a la salida. Con los 100 Ω de la salida 74LS, la corriente es unos 5 V ÷ 1100 Ω, o 4,5 mA.

## question:schmitt-cd40106

Un inversor Schmitt CD40106 a 5 V tiene su entrada en bajo. ¿Qué voltaje hay en su salida, con una carga de 10 kΩ?

## explain:schmitt-cd40106

Bajo a la entrada da alto a la salida: unos 5 V.

## question:schmitt-nand-hc132

Una puerta NAND Schmitt 74HC132 a 5 V tiene las dos entradas en bajo. ¿Qué voltaje hay en su salida, con una carga de 10 kΩ?

## explain:schmitt-nand-hc132

NAND es alto salvo que las dos entradas estén en alto. Las dos están en bajo, así que la salida es 5 V.

## question:schmitt-nand-cd4093

Una puerta NAND Schmitt CD4093 a 5 V tiene una entrada en alto y otra en bajo. ¿Qué voltaje hay en su salida, con una carga de 10 kΩ?

## explain:schmitt-nand-cd4093

Una entrada está en bajo, así que la salida NAND está en alto: unos 5 V.

## question:buffer-cd4050

Un búfer CD4050 a 5 V tiene su entrada mantenida en alto por un interruptor. ¿Qué voltaje hay en su salida, con una carga de 10 kΩ?

## explain:buffer-cd4050

Un búfer copia su entrada, pero con una salida fuerte. Alto a la entrada da alto a la salida: unos 5 V.

## question:buffer-hc4050

Un búfer 74HC4050 a 5 V tiene su entrada mantenida en alto por un interruptor y alimenta una carga de 1 kΩ. ¿Aproximadamente qué corriente circula por la carga?

## explain:buffer-hc4050

Alto a la entrada da alto a la salida. La salida de este búfer actúa como unos 200 Ω en serie con 5 V, así que la carga lleva unos 5 V ÷ 1200 Ω, que son 4,2 mA.

## question:level-shifter-high-side

Un conversor de nivel une un lado de 3,3 V y un lado de 5 V. Sin pulsar nada, ¿qué voltaje hay en el pin HV1 del lado de 5 V?

## explain:level-shifter-high-side

Cada canal tiene una resistencia pull-up en ambos lados. Sin señal que lo tire a bajo, HV1 se queda en los 5 V del lado alto.
