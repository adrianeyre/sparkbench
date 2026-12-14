<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa de estilo XIAO** es una placa de 3,3 V del tamaño de un pulgar construida alrededor del SAMD21, un chip ARM. Tiene 11 pines, de D0 a D10, a lo largo de dos bordes, con medios agujeros para que también se pueda soldar plana sobre otra placa.

El pin A0 (D0) es un **DAC**: analogWrite en él da un voltaje real de 0 a 3,3 V. Todos los demás pines pueden leer voltajes analógicos, y la mayoría pueden hacer PWM.

Ejecuta C o MicroPython, que llama a sus pines de A0_D0 a A10_D10. Su LED de usuario amarillo se enciende cuando su pin está en LOW. Sus pines solo aceptan 3,3 V.
