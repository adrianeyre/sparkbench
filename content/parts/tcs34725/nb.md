<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS34725** er en fargesensor. Bak det bitte lille vinduet er det fotodioder med rødt, grønt og blått filter og én uten filter (klar). Den teller lyset hver av dem får og sender de fire tellingene til et kort over I2C, på adresse 0x29.

Den sitter på et lite kort med en hvit LED ved siden av sensoren. LED-en lyser opp det du holder foran den, så farger leses likt i en mørk boks; trekk LED-pinnen lav for å slå den av. Du kan stille inn forsterkningen (1×, 4×, 16× eller 60×) og hvor lenge den samler lys (2,4 ms til 614 ms). INT-pinnen kan gå lav når lyset går ut av et område du har stilt inn.

Den passer til fargesorterere, fargematchspill og lamper som kopierer fargen på et kort.
