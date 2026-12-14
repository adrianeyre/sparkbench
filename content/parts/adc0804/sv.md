<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADC0804** är en 8-bitars analog-till-digital-omvandlare (ADC). Den gör om spänningen mellan VIN(+) och VIN(−) till ett tal från 0 till 255, och lägger ut alla åtta bitarna på sina stift DB0 till DB7 på en gång. Det är en parallell utgång: ingen buss, bara åtta trådar.

Det är ett chip med 20 stift som går på 5 V. Tre styrlinjer pratar med kortet. En puls på **WR** startar en mätning, **INTR** går LÅG när den är klar, och att dra **RD** LÅG lägger ut talet på datastiften. **CS** måste vara LÅG för att något av detta ska fungera. VREF/2 bestämmer hela området: lämnas den öppen ligger den på halva VCC, så 5 V läses som 255. Dess klocka kommer från ett motstånd och en kondensator på CLK R och CLK IN, och en mätning tar ungefär 100 µs.

Den visar hur en omvandlare lämnar över sitt resultat. Med WR kopplad till INTR, och CS och RD till jord, går den av sig själv, och lysdioder på datastiften räknar uppåt när spänningen stiger. Dess utgångar går upp till 5 V, vilket är för mycket för ett 3,3 V-kort.
