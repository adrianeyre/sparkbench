## title

Biestables puestos a uno y a cero

## summary

Los pines PRE y CLR de un biestable fuerzan su salida sin ningún reloj. Predice el resultado.

## question:d-hct74-preset

En un 74HCT74, la entrada PRE (pin 4) se mantiene en bajo. Esto fuerza Q (pin 5) a alto. ¿Qué voltaje hay en Q, con una carga de 10 kΩ?

## explain:d-hct74-preset

PRE es una entrada activa en bajo: ponerla en bajo pone Q en alto, sea cual sea el reloj y D. Q queda en unos 5 V.

## question:d-ls74-clear

En un 74LS74, la entrada CLR (pin 1) se mantiene en bajo. Esto fuerza Q a bajo, así que Q̄ (pin 6) pasa a alto. ¿Qué corriente circula por una carga de 1 kΩ en Q̄?

## explain:d-ls74-clear

CLR es activa en bajo: ponerla en bajo borra Q, así que Q̄ está en alto. La salida del 74LS actúa como 100 Ω en serie con 5 V: 5 V ÷ 1100 Ω son unos 4,5 mA.

## question:jk-hct112-clear

En un 74HCT112, la entrada CLR (pin 15) se mantiene en bajo. Esto fuerza Q a bajo, así que Q̄ (pin 6) pasa a alto. ¿Qué voltaje hay en Q̄, con una carga de 10 kΩ?

## explain:jk-hct112-clear

CLR es activa en bajo. Borra Q, así que Q̄ está en alto: unos 5 V.

## question:jk-ls112-preset

En un 74LS112, la entrada PRE (pin 4) se mantiene en bajo. Esto fuerza Q (pin 5) a alto. ¿Qué corriente circula por una carga de 1 kΩ en Q?

## explain:jk-ls112-preset

PRE es activa en bajo: pone Q en alto. La salida del 74LS actúa como 100 Ω en serie con 5 V, así que la corriente es de unos 5 V ÷ 1100 Ω, 4,5 mA.
