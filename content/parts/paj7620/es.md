<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **PAJ7620** es un sensor de gestos. Un LED infrarrojo ilumina tu mano y una diminuta cámara con su propio procesador la observa, a unos 5 a 15 cm. Reconoce nueve gestos: arriba, abajo, izquierda, derecha, acercar, alejar, un círculo en sentido horario, un círculo en sentido antihorario y un saludo con la mano.

La placa tiene cinco pines: VCC, GND, SCL, SDA e INT. Su regulador le permite funcionar con 3,3 V o 5 V. Responde en la dirección I2C 0x73, e INT pasa a bajo cada vez que ve un gesto, para que la placa pueda preguntar cuál ha sido.

Va bien para interruptores sin contacto, lámparas y reproductores de música que controlas moviendo la mano.
