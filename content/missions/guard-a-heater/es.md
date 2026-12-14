## title

Proteger un calefactor con un PIA

## summary

Pon un PIA en el cable de fase de un calefactor, con una intensidad nominal que le convenga.

## complete

El PIA lleva los 8,7 A completos del calefactor. Su intensidad nominal es mayor, así que se queda conectado. Si la corriente subiera mucho por encima de ella, saltaría. No trabajes nunca con red eléctrica de verdad: esto es una simulación.

## step:wire-the-mcb

Añade un **PIA**. Conecta la L de la alimentación a su terminal **in**, y su terminal **out** a la L del calefactor.

## step:pick-a-rating

Selecciona el PIA y comprueba que su intensidad nominal sea de al menos 10 A. El calefactor consume unos 8,7 A. Pulsa **Ejecutar**.

## tip:wire-the-mcb

El PIA va en el cable de fase, antes del calefactor.

## tip:pick-a-rating

Cambia el ajuste de intensidad nominal del PIA si hace falta y luego pulsa Ejecutar.

## hint:mcb-in

Conecta la L de la alimentación al terminal in del PIA.

## hint:mcb-out

Conecta el terminal out del PIA a la L del calefactor.

## hint:rating-low

La intensidad nominal es demasiado pequeña para el calefactor. Pon el PIA en 10 A o más.

## hint:heater-cold

El calefactor no consume su corriente. ¿Está funcionando el circuito?

## deeper:mcb-curve

Un PIA no salta en el instante en que supera su intensidad nominal. Un poco por encima, tarda muchos segundos en calentarse y saltar. Un cortocircuito grande lo hace saltar al instante. Eso deja que un calefactor se encienda sin problemas, pero aun así evita que un cable se caliente.
