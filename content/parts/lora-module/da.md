<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LoRa-modulet** er en radio med lang rækkevidde. Det bruger en chip som SX1278 eller RFM95 og spreder hver pakke ud over et bredt bånd i stigende "chirps", så selv et lillebitte signal kan høres: et par kilometer i åbent land, fra et batteri, der holder i måneder. Til gengæld er det langsomt og sender kun et par hundrede byte i sekundet.

Modulet har otte ben: GND, 3.3V, MISO, MOSI, SCK og NSS til SPI, RST til at nulstille det og DIO0, der går HIGH, når en pakke er sendt eller er ankommet. Det kører kun på 3,3 V. Radioen sidder under metalskærmen, og den snoede fjeder er dets antenne.

To LoRa-moduler hører kun hinanden, når de deler fire ting: frekvensen (f.eks. 433 MHz), spredningsfaktoren (7 til 12: højere er langsommere, men når længere), båndbredden (f.eks. 125 kHz) og synkroniseringsordet (0x12, medmindre begge programmer ændrer det). `LoRa`-biblioteket i C og `lora`-modulet i Python indstiller dem. Det passer til vejrstationer, sensorer ude i marken og radiofyr.
