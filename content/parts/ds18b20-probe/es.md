<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **DS18B20** es un chip termómetro digital, aquí sellado en un tubo de acero inoxidable con un cable impermeable para poder meterlo en agua, tierra o un congelador. Lee de −55 a 125 °C, con ±0,5 °C, en pasos de 0,5 °C hasta 0,0625 °C según la resolución que elijas.

Habla por el bus **1-Wire**: un solo cable de datos, **DQ** (amarillo), más **VDD** (rojo) y **GND** (negro). La placa empieza cada mensaje con un pulso de reinicio, y cada sonda tiene su propio código ROM de 64 bits, así que muchas sondas pueden compartir un pin. DQ necesita una resistencia pull-up de **4,7 kΩ** a la alimentación: la sonda y la placa solo ponen la línea en bajo.

Una lectura completa de 12 bits tarda 750 ms. Si lees antes de pedir una conversión, obtienes 85 °C, el valor con el que arranca.
