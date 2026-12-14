<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AMG8833** (Grid-EYE) to kamera termowizyjna z 64 pikselami: siatką 8 × 8 termometrów na podczerwień za maleńką soczewką. Widzi ciepło ludzi, zwierząt, kubków i kaloryferów od 0 do 80 °C, dziesięć obrazów na sekundę, nawet w ciemności.

Siedzi na płytce z VIN, GND, SCL i SDA oraz INT (alarm, gdy piksel przekroczy ustawiony poziom) i AD0. Gdy AD0 jest w stanie wysokim (tak jak zostawia go płytka), odpowiada pod adresem I2C 0x69; połącz AD0 z masą, żeby dostać 0x68. Każdy piksel jest odczytywany w ćwiartkach stopnia, a własny termistor układu podaje temperaturę płytki.

Nadaje się do obrazów cieplnych na małym ekranie, liczników ludzi i szukania ciepłych rzeczy.
