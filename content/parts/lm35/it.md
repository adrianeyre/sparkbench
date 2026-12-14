<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**LM35** è un sensore di temperatura in un contenitore TO-92 a tre gambe. La sua uscita, **VOUT**, è di **10 mV per ogni grado Celsius**: 0,25 V a 25 °C e 1 V a 100 °C. Niente calibrazione e niente libreria: leggilo con `analogRead` e moltiplica.

Con la faccia piatta rivolta verso di te le gambe sono **+VS**, **VOUT** e **GND**. Funziona da 4 a 30 V e assorbe solo circa 60 µA, quindi si scalda appena da solo. Collegato in modo così semplice legge da circa 2 °C fino a 150 °C.

Su una scheda a 5 V ogni passo di un ADC a 10 bit vale circa 0,5 °C.
