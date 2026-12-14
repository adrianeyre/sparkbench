<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo oscilador de cristal** es un cristal y el circuito que lo hace vibrar, sellados en una cápsula metálica con cuatro pines en las esquinas del espacio de un chip de 14 pines.

Dale 5 V en VCC y 0 V en GND y su pin OUT da una onda cuadrada a su frecuencia. No hacen falta condensadores ni resistencias.

Conecta OUT al XTAL1 de un microcontrolador para darle reloj, o a un chip lógico que necesite reloj. Su ajuste **Frecuencia** elige de 1 MHz a 20 MHz.
