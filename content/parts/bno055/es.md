<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **BNO055** es un sensor de orientación absoluta. Como otros sensores de nueve ejes, tiene un acelerómetro, un giroscopio y una brújula, pero además tiene un pequeño procesador que combina sus lecturas. Así da el rumbo, el balanceo y el cabeceo directamente, en grados, sin cálculos en la placa.

La placa tiene nueve pines: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 y PS1. Su regulador le permite funcionar de 3 V a 5 V. Responde en la dirección I2C 0x28, o 0x29 con ADR en alto. Tarda unos dos tercios de segundo en arrancar; mantener RST en bajo lo reinicia.

Va bien para robots que necesitan saber hacia dónde miran, estabilizadores de cámara y rastreadores de movimiento. En un robot en la Arena lee la posición real del robot.
