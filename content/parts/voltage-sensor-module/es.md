<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo sensor de tensión** es un divisor de tensión en una pequeña placa: una resistencia de 30 kΩ y una de 7,5 kΩ. Divide por cinco la tensión de su borne de tornillo, así que hasta 25 V se convierten en hasta 5 V, seguros para el pin analógico de una placa de 5 V.

Pon la tensión a medir en **VCC** y **GND**, y lee **S**. Multiplica por cinco lo que leas para recuperar la tensión. El pin **+** no está conectado a nada.

Se usa para vigilar una batería o un panel solar.
