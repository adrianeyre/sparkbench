## title

Controladores y motores con fallos

## summary

Cada circuito debería funcionar, pero algo está mal. Encuéntralo.

## question:kicker-flyback

Un transistor debería activar este solenoide de 5 V cuando se enciende, pero el circuito se pone en cortocircuito. ¿Qué está mal?

## hint:kicker-flyback

Mira el diodo que hay en el solenoide. ¿Hacia dónde debería mirar su raya?

## explain:kicker-flyback

El diodo está al revés. Su raya debe mirar a +, para que solo conduzca cuando la bobina da el golpe de retorno. Al revés, une + con el transistor y pone en cortocircuito la alimentación.

## question:sn754410-enable

Este SN754410 debería hacer girar el motor, pero el motor sigue parado. El interruptor está encendido. ¿Qué está mal?

## hint:sn754410-enable

Un puente necesita su pin de habilitación en alto antes de mover el motor.

## explain:sn754410-enable

El pin 1, el de habilitación, no está unido a +. Con la habilitación en bajo, las salidas del chip siguen apagadas, digan lo que digan las entradas.

## question:tb6612-standby

Este TB6612FNG debería hacer girar el motor, pero el motor sigue parado. ¿Qué está mal?

## hint:tb6612-standby

El TB6612FNG tiene un pin que enciende o apaga todo el chip.

## explain:tb6612-standby

STBY, el pin de espera, no está unido a +. El chip sigue dormido hasta que STBY pasa a alto, así que el motor no recibe nada.

## question:l298n-ground

Este módulo L298N debería hacer girar el motor, pero no pasa nada. ¿Qué está mal?

## hint:l298n-ground

Un módulo controlador necesita un camino de vuelta al lado − de la alimentación.

## explain:l298n-ground

El pin GND del módulo no está unido al raíl −. Sin tierra, no puede pasar corriente por el módulo, así que el motor no gira.

## question:uln2803-ground

Un ULN2803 debería encender el LED y activar el solenoide, pero ambos siguen apagados. ¿Qué está mal?

## hint:uln2803-ground

El chip lleva sus salidas a bajo. ¿Adónde va esa corriente?

## explain:uln2803-ground

El pin 9, la tierra del chip, no está unido a −. Todos los interruptores de salida terminan en ese pin, así que nada puede absorber corriente.

## question:uln2003-led-backwards

Una matriz ULN2003 debería encender este LED rojo, pero el LED sigue apagado. ¿Qué está mal?

## hint:uln2003-led-backwards

Mira las patas del LED. ¿En qué sentido pasa la corriente por él?

## explain:uln2003-led-backwards

El LED está al revés. Su pata larga (el ánodo) debe mirar al lado + y su pata corta a la salida del chip.
