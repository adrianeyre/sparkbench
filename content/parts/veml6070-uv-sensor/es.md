<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensor UV** mide la luz ultravioleta, la parte de la luz solar que causa quemaduras. Este es una pequeña placa con el chip VEML6070, que cuenta la luz UV que cae en su pequeña ventana y da la cuenta como un número. Una cuenta mayor significa un índice UV mayor.

Sus pines son VIN, GND, SCL, SDA y ACK. Habla por I2C, usando las direcciones 0x38 y 0x39. Esta placa no tiene resistencias pull-up, así que SDA y SCL necesitan cada una una resistencia a la alimentación (4,7 kΩ es lo habitual). El tiempo de integración, fijado con una orden de la placa, es cuánto cuenta el chip en cada lectura: un tiempo más largo da lecturas mayores y más sensibles, pero llegan más despacio. ACK es una salida de alerta que puedes dejar sin conectar.

Se usa en estaciones meteorológicas y medidores UV de llevar encima, para avisar de cuándo es hora de buscar sombra.
