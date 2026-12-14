<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **AS7341** is een spectrale kleursensor. In plaats van alleen rood, groen en blauw splitst hij licht in acht smalle kleurbanden, van violet (415 nm) tot dieprood (680 nm), en hij meet ook helder licht en nabij-infrarood: elf kanalen in totaal. Hij leest de kleur van wat voor hem is.

Het printje heeft zeven pinnen: VIN, 3Vo, GND, SCL, SDA, INT en GPIO. Dankzij de spanningsregelaar werkt hij op 3,3 V of 5 V, en hij antwoordt op I2C-adres 0x39. De chip heeft zes omzetters, dus een board leest eerst F1 tot F4 en daarna F5 tot F8, en schakelt ze in de chip om.

Hij past bij kleuren vergelijken, plantenlampen controleren en eenvoudige spectrometers.
