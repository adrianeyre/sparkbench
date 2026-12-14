<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **LM35** es un sensor de temperatura en un encapsulado TO-92 de tres patas. Su salida, **VOUT**, es de **10 mV por cada grado Celsius**: 0,25 V a 25 °C y 1 V a 100 °C. Sin calibración y sin biblioteca: léelo con `analogRead` y multiplica.

Con la cara plana hacia ti, las patas son **+VS**, **VOUT** y **GND**. Funciona de 4 a 30 V y consume solo unos 60 µA, así que apenas se calienta solo. Conectado de esta forma sencilla lee desde unos 2 °C hasta 150 °C.

En una placa de 5 V cada paso de un ADC de 10 bits es de unos 0,5 °C.
