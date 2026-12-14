<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **AHT20** es un sensor barato de temperatura y humedad. Lee la temperatura con unos ±0,3 °C y la humedad con unos ±2 %, de sobra para una habitación, un armario o una maceta.

Tiene cuatro pines: VIN, GND, SCL y SDA. Funciona de 2,2 V a 5,5 V y siempre responde en la dirección I2C 0x38, así que solo cabe uno en un bus. Una placa le pide que mida, espera unos 80 ms mientras un indicador de ocupado está activo y luego lee juntas la temperatura y la humedad.

Sustituye al antiguo AHT10, y las bibliotecas de uno suelen servir para el otro.
