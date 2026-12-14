<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM35** er en temperatursensor i en TO-92-kapsel med tre ben. Utgangen, **VOUT**, er **10 mV per grad Celsius**: 0,25 V ved 25 °C og 1 V ved 100 °C. Ingen kalibrering og ikke noe bibliotek: les den med `analogRead` og gang.

Med den flate siden mot deg er bena **+VS**, **VOUT** og **GND**. Den går på 4 til 30 V og trekker bare omtrent 60 µA, så den varmer seg knapt selv. Koblet på denne enkle måten måler den fra omtrent 2 °C opp til 150 °C.

På et 5 V-kort er hvert trinn på en 10-biters ADC omtrent 0,5 °C.
