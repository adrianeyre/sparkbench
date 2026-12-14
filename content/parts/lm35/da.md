<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM35** er en temperatursensor i en TO-92-pakke med tre ben. Dens udgang, **VOUT**, er **10 mV for hver grad Celsius**: 0,25 V ved 25 °C og 1 V ved 100 °C. Ingen kalibrering og intet bibliotek: Læs den med `analogRead` og gang.

Med den flade side mod dig er benene **+VS**, **VOUT** og **GND**. Den kører på 4 til 30 V og trækker kun omkring 60 µA, så den næsten ikke varmer sig selv. Koblet så enkelt måler den fra omkring 2 °C op til 150 °C.

På et 5 V-kort er hvert trin på en 10-bit ADC omkring 0,5 °C.
