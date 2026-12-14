## title

Mover un NEMA 17 paso a paso

## summary

Un controlador step-stick convierte dos señales simples, STEP y DIR, en las corrientes de bobina que necesita un motor paso a paso NEMA 17.

## complete

Tu NEMA 17 gira dos vueltas en un sentido y dos de vuelta, acelerando y frenando. Cada pulso en STEP es un paso. DIR dice en qué sentido. Los controladores A4988 y DRV8825 se llaman step-sticks, y hacen el mismo trabajo. La placa nunca tiene que conmutar la gran corriente de la bobina por sí misma.

## step:add-driver

Añade un **controlador step-stick**. Un **A4988** es un buen comienzo; un **DRV8825** también serviría. Sus pines STEP y DIR van a los pines 3 y 4 de la placa. Su pin VMOT va junto al cable rojo y su pin GND junto al cable negro. En un A4988, une RST y SLP, y pon VDD junto a los 5 V de la placa.

## step:add-motor

Añade un **Motor paso a paso NEMA 17**. Sus cuatro cables van a los pines de bobina del controlador: 1A y 1B para la primera bobina, 2A y 2B para la segunda. Pulsa **Ejecutar**: el motor gira dos vueltas y luego dos de vuelta.

## hint:needs-driver

Arrastra un **controlador step-stick**, como un A4988, desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:step-not-on-pin

El STEP del controlador debe compartir columna con el pin 3 de la placa.

## hint:dir-not-on-pin

El DIR del controlador debe compartir columna con el pin 4 de la placa.

## hint:vmot-not-to-plus

El VMOT del controlador debe compartir columna con el cable rojo.

## hint:gnd-not-to-minus

GND del controlador debe compartir columna con el cable negro.

## hint:needs-motor

Arrastra un **Motor paso a paso NEMA 17** desde el cajón **Piezas**.

## hint:motor-current

El motor aún no recibe la corriente correcta.

## hint:motor-still

No llega corriente a las bobinas del motor. Comprueba que sus cables lleguen a 1A, 1B, 2A y 2B, y que el controlador tenga alimentación.

## hint:program-silent

El Programa no ha terminado sus movimientos. Si el motor está quieto, puede que el controlador no tenga alimentación en VDD, o que RST y SLP no estén unidos.

## deeper:microsteps

Un NEMA 17 da 200 pasos completos por vuelta. El controlador también puede dividir cada paso en mitades, cuartos y más pequeños. Los pines MS lo eligen. Pasos más pequeños hacen el motor más suave y silencioso.

## deeper:current-limit

Un step-stick mantiene la corriente de la bobina en el **límite de corriente** que fijes, para que las bobinas no se quemen. La propia alimentación de 12 V del motor es mucho más de lo que necesitan sus bobinas. El controlador la trocea en pulsos que dan justo la corriente adecuada.
