<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SCD40** är en pytteliten CO₂-sensor som mäter riktig koldioxid med ljud: en ljuspuls värmer CO₂ i dess kammare och en pytteliten mikrofon hör det (fotoakustisk mätning). Den mäter också temperatur och luftfuktighet, och läser 400 till 2000 ppm.

Den sitter på ett litet kort med VIN, GND, SCL och SDA och pratar I2C på adress 0x62, där varje ord följs av en kontrollbyte. Starta periodisk mätning så ger den ett nytt värde var 5:e sekund; fråga om datan är klar innan du läser den.

Den passar för små CO₂-mätare för sovrum och klassrum.
