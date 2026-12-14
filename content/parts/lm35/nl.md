<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **LM35** is een temperatuursensor in een TO-92-behuizing met drie pootjes. Zijn uitgang, **VOUT**, is **10 mV per graad Celsius**: 0,25 V bij 25 °C en 1 V bij 100 °C. Geen kalibratie en geen bibliotheek: lees hem met `analogRead` en vermenigvuldig.

Met de platte kant naar je toe zijn de pootjes **+VS**, **VOUT** en **GND**. Hij werkt op 4 tot 30 V en neemt maar ongeveer 60 µA op, dus hij warmt zichzelf nauwelijks op. Zo eenvoudig aangesloten meet hij van ongeveer 2 °C tot 150 °C.

Op een bord van 5 V is elke stap van een 10-bits ADC ongeveer 0,5 °C.
