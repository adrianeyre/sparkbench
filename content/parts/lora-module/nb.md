<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LoRa-modulen** er en radio med lang rekkevidde. Den bruker en brikke som SX1278 eller RFM95, og sprer hver pakke over et bredt bånd i stigende «chirps», så selv et bitte lite signal kan høres: noen kilometer i åpent landskap, fra et batteri som varer i månedsvis. Til gjengjeld er den treg og sender bare noen hundre byte i sekundet.

Kortet har åtte pinner: GND, 3.3V, MISO, MOSI, SCK og NSS for SPI, RST for å nullstille den, og DIO0, som går HIGH når en pakke er sendt eller har kommet fram. Den går bare på 3,3 V. Radioen sitter under metallskjermen, og fjæren som er rullet opp, er antennen.

To LoRa-moduler hører bare hverandre når de har fire ting felles: frekvensen (for eksempel 433 MHz), spredningsfaktoren (7 til 12: høyere er tregere, men når lenger), båndbredden (for eksempel 125 kHz) og synkroniseringsordet (0x12 med mindre begge programmene endrer det). `LoRa`-biblioteket i C og `lora`-modulen i Python stiller dem inn. Den passer til værstasjoner, sensorer ute i felten og radiofyr.
