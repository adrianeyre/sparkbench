## title

Mueve un motor paso a paso con reductora

## summary

Un pequeño motor paso a paso 28BYJ-48 necesita más corriente de la que da un pin de la placa. Una placa controladora ULN2003 lo mueve por ti.

## complete

Tu motor paso a paso da una vuelta completa y luego media vuelta hacia atrás. La placa envía cuatro pines en un patrón. El controlador ULN2003 refuerza cada uno, para que las bobinas del motor reciban suficiente corriente. Los cuatro LED del controlador se encienden por turnos mientras el motor avanza. Los engranajes del motor convierten 2048 pasos en una vuelta del eje.

## step:add-driver

Añade una **placa controladora ULN2003**. Sus pines IN1 a IN4 van a los pines 8, 9, 10 y 11 de la placa. Su pin VCC va junto al cable rojo y su pin GND junto al cable negro.

## step:add-motor

Añade un **motor paso a paso 28BYJ-48**. Sus cuatro cables de bobina van a los cuatro pines de salida del controlador: azul, rosa, amarillo y naranja. Su cable rojo va al riel +. Pulsa **Ejecutar**: el motor da una vuelta y luego media vuelta hacia atrás.

## hint:needs-driver

Arrastra una **placa controladora ULN2003** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:in1-not-on-pin

IN1 del controlador debe compartir columna con el pin 8 de la placa.

## hint:in4-not-on-pin

IN4 del controlador debe compartir columna con el pin 11 de la placa.

## hint:vcc-not-to-plus

VCC del controlador debe compartir columna con el cable rojo.

## hint:gnd-not-to-minus

GND del controlador debe compartir columna con el cable negro.

## hint:needs-motor

Arrastra un **motor paso a paso 28BYJ-48** desde el cajón **Piezas**.

## hint:red-not-to-plus

El cable rojo del motor debe unirse al riel +.

## hint:blue-not-on-driver

El cable azul del motor debe compartir columna con OUT4 del controlador.

## hint:orange-not-on-driver

El cable naranja del motor debe compartir columna con OUT1 del controlador.

## hint:program-silent

Pulsa **Ejecutar** y espera un momento a que la placa inicie su Programa.

## deeper:why-a-driver

Cada bobina de este motor consume unos 100 mA. Un pin de la placa da unos 20 mA, así que no puede hacerlo solo. El ULN2003 tiene siete interruptores de transistor Darlington. Cada uno deja que una corriente diminuta de pin conmute una corriente grande de bobina. Los pequeños LED de la placa muestran qué bobinas están encendidas.

## deeper:gearing

El motor paso a paso necesita 32 pasos para dar una vuelta. Una caja de engranajes interna lo frena 64 veces. Así que el eje necesita 2048 pasos para una vuelta. Gira despacio, pero con buena fuerza.
