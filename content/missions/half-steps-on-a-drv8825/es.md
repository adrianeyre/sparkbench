## title

Medios pasos con un DRV8825

## summary

Un DRV8825 puede dar pasos más pequeños si pones su pin M0 en alto. Únelo a 5 V y cuenta las vueltas.

## complete

M0 en alto pone el DRV8825 en modo de medio paso: 400 pasos hacen una vuelta. El motor va más suave, y el programa contó las vueltas en el Monitor Serie. El DRV8825 fabrica su propia alimentación lógica a partir de los 12 V del motor, así que no necesita cable VDD.

## step:add-driver

Añade un **controlador DRV8825**. Sus pines STEP y DIR van a los pines 3 y 4 de la placa. Su pin VMOT va junto al cable rojo y su pin GND junto al cable negro. Sus cuatro pines de bobina van al NEMA 17.

## step:join-m0

Añade un Cable desde el pin **M0** del controlador al pin **5V** de la placa. Pulsa **Ejecutar**: el Monitor Serie cuenta las vueltas, y el motor da medios pasos.

## hint:needs-driver

Arrastra un **controlador DRV8825** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:step-not-on-pin

El STEP del controlador debe compartir columna con el pin 3 de la placa.

## hint:dir-not-on-pin

El DIR del controlador debe compartir columna con el pin 4 de la placa.

## hint:vmot-not-to-plus

El VMOT del controlador debe compartir columna con el cable rojo.

## hint:gnd-not-to-minus

El GND del controlador debe compartir columna con el cable negro.

## hint:m0-not-high

El M0 del controlador debe estar unido con un Cable al pin 5V de la placa.

## hint:motor-current

El motor aún no recibe la corriente correcta.

## hint:motor-still

No llega corriente al motor. Comprueba que los cuatro pines de bobina llegan al NEMA 17.

## hint:no-turns

El recuento de vueltas aún no ha llegado a 1. Déjalo funcionar un poco más.

## deeper:m-pins

Los tres pines M0, M1 y M2 eligen el tamaño del paso. Todos en bajo son pasos completos. M0 en alto son medios pasos. Más pines en alto dan pasos de un cuarto, un octavo, un dieciseisavo y un treintaidosavo. Cada vez que se divide a la mitad, hay el doble de pasos para una vuelta.
