<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADC0804** er en 8-bit analog-til-digital-konverter (ADC). Den gør spændingen mellem VIN(+) og VIN(−) til et tal fra 0 til 255 og lægger alle otte bit på sine ben DB0 til DB7 på én gang. Det er en parallel udgang: ingen bus, bare otte ledninger.

Det er en chip med 20 ben, der kører på 5 V. Tre styrelinjer taler med boardet. En puls på **WR** starter en måling, **INTR** går LOW, når den er færdig, og når **RD** trækkes LOW, kommer tallet ud på databenene. **CS** skal være LOW, før noget af dette virker. VREF/2 bestemmer hele området: lader du den være åben, ligger den på halvdelen af VCC, så 5 V aflæses som 255. Dens clock kommer fra en modstand og en kondensator på CLK R og CLK IN, og en måling tager ca. 100 µs.

Den viser, hvordan en konverter afleverer sit resultat. Med WR bundet til INTR, og CS og RD til stel, kører den af sig selv, og LED'er på dens databen tæller op, når spændingen stiger. Dens udgange svinger op til 5 V, hvilket er for meget for et 3,3 V-board.
