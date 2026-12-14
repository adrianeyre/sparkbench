<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MCP4131** es un potenciómetro digital. Tiene una pista de resistencia de P0A a P0B y un cursor, P0W, que se desliza por ella, igual que un mando. Una placa mueve el cursor por SPI en lugar de una mano. Hay 129 posiciones: 0 pone el cursor en P0B y 128 en P0A, y empieza en el medio. La pista entera es de 5 kΩ, 10 kΩ, 50 kΩ o 100 kΩ, según el ajuste **Resistencia** de la pieza.

Es un chip de 8 pines. CS, SCK y SDI/SDO son sus pines SPI, y VSS y VDD lo alimentan de 1,8 V a 5,5 V. Para colocar el cursor, pon CS en LOW y envía dos bytes: 0x00 y luego la posición. Un solo byte 0x04 lo sube un paso, y 0x08 lo baja un paso. Los extremos de la pista deben quedarse entre VSS y VDD.

Úsalo donde un programa deba girar el mando: un control de volumen, el contraste de una pantalla o la ganancia de un amplificador.
