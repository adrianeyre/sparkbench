<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX98357** er en liten klasse D-forsterker med I2S-inngang. Et kort sender den lyd som tall, prøve for prøve, over tre ledninger: bitklokken (**BCLK**), venstre-høyre-klokken (**LRC**, også kalt word select) og dataene (**DIN**). Brikken gjør tallene om til lyd igjen og driver en høyttaler på 4 til 8 Ω med opptil 3 W, uten andre deler og uten analoge ledninger som kan fange opp brumming.

Den sitter på et lite kort med en pinnerekke på sju pinner (LRC, BCLK, DIN, GAIN, SD, GND og Vin) og en toveis skrueklemme for høyttaleren. Den går på 2,5 til 5,5 V. **SD** velger hva den spiller ut fra spenningen: åpen, gjennomsnittet av venstre og høyre kanal; koblet til Vin, venstre; gjennom en motstand, høyre; koblet til GND, slår den seg av. **GAIN** stiller inn lydstyrken: åpen er 9 dB, til GND 12 dB, til Vin 6 dB, og gjennom 100 kΩ til GND eller Vin 15 dB eller 3 dB.

Den passer til ESP32-prosjekter som snakker eller spiller lyd: alarmer, lydeffekter, tale og nettradio. BCLK og LRC må ikke byttes om, og DIN går til pinnen kortet sender på.
