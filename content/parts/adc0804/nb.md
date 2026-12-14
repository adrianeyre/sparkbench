<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADC0804** er en 8-bits analog-til-digital-omformer (ADC). Den gjør spenningen mellom VIN(+) og VIN(−) om til et tall fra 0 til 255, og legger alle åtte bitene på pinnene DB0 til DB7 samtidig. Dette er en parallell utgang: ingen buss, bare åtte ledninger.

Det er en brikke med 20 pinner som går på 5 V. Tre styrelinjer snakker med kortet. En puls på **WR** starter en måling, **INTR** går LAV når den er ferdig, og setter du **RD** LAV, kommer tallet ut på datapinnene. **CS** må være LAV for alt dette. VREF/2 bestemmer hele området: står den åpen, ligger den på halvparten av VCC, så 5 V leses som 255. Klokken kommer fra en motstand og en kondensator på CLK R og CLK IN, og én måling tar omtrent 100 µs.

Den viser hvordan en omformer leverer resultatet sitt. Med WR koblet til INTR, og CS og RD til jord, går den av seg selv, og LED-er på datapinnene teller oppover mens spenningen stiger. Utgangene går helt opp til 5 V, som er for mye for et 3,3 V-kort.
