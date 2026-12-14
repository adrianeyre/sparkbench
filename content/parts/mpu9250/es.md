<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MPU9250** es un sensor de movimiento de nueve ejes: un acelerómetro de tres ejes (inclinación y sacudidas), un giroscopio de tres ejes (lo rápido que gira) y una brújula de tres ejes (un AK8963 dentro del mismo encapsulado), todo en un chip.

La placa GY-9250 tiene diez pines: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS y FSYNC. Su regulador le permite funcionar de 3 V a 5 V. Responde en la dirección I2C 0x68, o 0x69 con AD0 en alto. La brújula responde en 0x0C en cuanto la placa activa el bypass del chip, como hacen las bibliotecas. NCS está puesto a alto para I2C.

Va bien para drones, robots que se equilibran y brújulas que siguen funcionando inclinadas. En un robot en la Arena, nota la inclinación, el giro y el rumbo reales del robot.
