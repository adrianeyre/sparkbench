<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AO3400** er en bitteliten N-kanals MOSFET. Den er så liten at den sitter på et lite breakout-kort, så du kan plugge den inn som en større komponent. Stiftene er gate, source og drain.

Den slår seg helt på med bare 2,5 V på gaten. Det gjør den godt egnet for 3,3 V-kort som en ESP32 eller en Pico. Den kan bryte noen få ampere.

Koble source til jord og lasten mellom drain og +. Sett en motstand på 10 kΩ fra gaten til source.

Hold gaten under 12 V, ellers går det tynne gatelaget inni i stykker.
