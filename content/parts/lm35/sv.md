<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM35** är en temperatursensor i ett trebent TO-92-hus. Dess utgång, **VOUT**, är **10 mV för varje grad Celsius**: 0,25 V vid 25 °C och 1 V vid 100 °C. Ingen kalibrering och inget bibliotek: läs den med `analogRead` och multiplicera.

Med den platta sidan mot dig är benen **+VS**, **VOUT** och **GND**. Den går på 4 till 30 V och drar bara cirka 60 µA, så den värmer knappt sig själv. Kopplad på det enkla sättet mäter den från cirka 2 °C upp till 150 °C.

På ett 5 V-kort är varje steg på en 10-bitars ADC cirka 0,5 °C.
