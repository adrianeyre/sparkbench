## title

Silenciar un timbre

## summary

Pon un condensador de seguridad X2 en el lado de 12 V de un transformador de timbre.

## complete

El condensador X2 está en el lado de 12 V del transformador. Solo deja pasar unos pocos miliamperios, así que el timbre no cambia. Los de verdad absorben el ruido eléctrico. No trabajes nunca con red eléctrica de verdad: esto es una simulación.

## step:add-the-capacitor

Añade un **condensador de seguridad X2** en la protoboard. Conecta una pata a S1 del transformador y la otra pata a su S2. Ajusta su capacidad a 1 µF.

## step:run-it

Pulsa **Ejecutar**. El timbre se atrae como antes. También pasa una pequeña corriente por el condensador.

## tip:add-the-capacitor

Conecta desde el transformador a un agujero de la misma columna que cada pata del condensador.

## tip:run-it

Pulsa Ejecutar y déjalo funcionando.

## hint:no-capacitor

Añade un condensador de seguridad X2 a la protoboard y ajústalo a 1 µF.

## hint:across-secondary

Conecta una pata a S1 del transformador y la otra pata a su S2.

## hint:bell-silent

La bobina no consume corriente. ¿Está funcionando el circuito?

## hint:capacitor-idle

El condensador aún no lleva corriente. Comprueba sus Cables y luego ejecuta.

## deeper:x2-rating

Los condensadores X2 están hechos para fallar de forma segura en la red eléctrica: si uno se avería, se abre en lugar de incendiarse. Están calificados para 275 V CA. Aquí está a 12 V, donde un condensador de 1 µF deja pasar unos 4 mA, porque la corriente es 2π por la frecuencia, por la capacidad, por la tensión.
