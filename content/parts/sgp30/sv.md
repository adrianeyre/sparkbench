<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SGP30** talar om hur frisk luften är. Den har en liten het platta vars motstånd ändras när gaser rör vid den. Av det uppskattar den två tal: eCO₂, en motsvarande koldioxidhalt i ppm (cirka 400 utomhus, över 1000 i ett kvavt rum), och TVOC, summan av andra gaser som lukter och lösningsmedel, i ppb.

Den har fyra stift: VIN, GND, SCL och SDA, med en regulator för 3,3 V eller 5 V. Den svarar på I2C-adress 0x58. Den heta plattan drar cirka 48 mA, mycket mer än de flesta sensorer.

Efter att ett kort startat den läser SGP30 ett fast 400 ppm och 0 ppb de första 15 sekunderna medan plattan värms upp. Därefter ska den läsas en gång i sekunden, så att den kan hålla reda på hur ren luft ser ut.
