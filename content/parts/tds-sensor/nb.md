<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TDS-sensor** måler totalt oppløste stoffer: hvor mye salt, mineraler og annet som er oppløst i vann, i deler per million (ppm). Springvann er ofte 100–300 ppm, regnvann nær 0.

En probe med to pinner går ned i vannet, og ledningen plugges inn i et lite kort med tre pinner: A (signalet), + (3,3–5,5 V) og −. A går fra 0 V opp til omtrent 2,3 V for 0 til 1000 ppm, langs kortets tredjegradskurve: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. Varmt vann leder bedre, så målingen stiger omtrent 2 % for hver °C over 25 °C; et Program retter det ved å dele spenningen på 1 + 0,02 × (temperatur − 25).

Still inn **Løste stoffer (TDS)** og vannets **Temperatur** under en kjøring.
