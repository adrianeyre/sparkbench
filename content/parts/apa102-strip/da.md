<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **APA102-LED-strip** er en række farve-LED'er, hver med sin egen lillebitte chip. I modsætning til en strip i WS2812B-stil har den to indgangsledninger: **CI**, en clock, og **DI**, data. Det gør den til SPI: hver bit læses, når clocken tikker, så timingen behøver ikke være helt præcis, og LED'erne kan opdateres meget hurtigt.

En ramme starter med 32 nul-bit. Derefter tager hver LED 32 bit: en lysstyrke fra 0 til 31 og så blå, grøn og rød. Den første LED beholder den første ramme og sender resten videre.

Lange strips trækker meget strøm, så giv dem deres egen 5 V-forsyning, og forbind dens stel til boardets.

Den bruges til hurtige lyseffekter og POV-skærme (persistence of vision), hvor øjet ser et billede i en hurtigt bevægende lysrække.
