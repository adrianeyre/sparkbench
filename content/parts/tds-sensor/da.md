<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TDS-sensor** måler totalt opløste stoffer: hvor meget salt, mineraler og andet der er opløst i vand, i milliontedele (ppm). Postevand er tit 100–300 ppm, regnvand tæt på 0.

En føler med to stifter kommer i vandet, og dens kabel sættes i et lille print med tre ben: A (signalet), + (3,3–5,5 V) og −. A går fra 0 V op til ca. 2,3 V for 0 til 1000 ppm, langs printets tredjegradskurve: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. Varmt vand leder bedre, så målingen stiger ca. 2 % for hver °C over 25 °C; et program retter den ved at dividere spændingen med 1 + 0,02 × (temperatur − 25).

Indstil **Opløste stoffer (TDS)** og vandets **Temperatur** under en kørsel.
