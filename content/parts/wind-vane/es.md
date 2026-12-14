<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **veleta** indica hacia dónde sopla el viento. Su cola hace girar un imán sobre ocho interruptores de lengüeta, cada uno con su propia resistencia; entre dos interruptores se cierran los dos, así que tiene 16 posiciones, cada una con su propia resistencia, de 688 Ω a 120 kΩ.

Tiene dos cables, A y B. Pon una resistencia de 10 kΩ de un cable a 5 V y el otro cable a GND, y lee el punto medio en un pin analógico: cada dirección da su propio voltaje. Busca el valor más cercano a la lectura en una tabla de las 16 direcciones (norte es 33 kΩ, este 1 kΩ, sur 3,9 kΩ, oeste 120 kΩ).

Ajusta la **Dirección del viento** en pasos de 22,5° durante una ejecución; salta a la más cercana de sus 16 direcciones.
