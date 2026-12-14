<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i Pi Zero-stil** är en pytteliten Enkortsdator: en hel dator, med wifi, på ett kort lika stort som ett tuggummi. Det har samma 40-stifts kontaktlist som kortet i Pi-stil, med 3,3 V GPIO-stift numrerade med sina BCM-nummer.

Det kör ett Python-Program efter en kort uppstart, som är lite långsammare än på det större kortet i Pi-stil. Driv lysdioder, knappar och motorer med `gpiozero`, och nå nätverket med `requests`. Det har inga analoga ingångar, och dess stift får aldrig få 5 V.

Det ligger på Arbetsbänken bredvid kopplingsdäcket. I Sparkbench är nätverket ett låtsasnätverk inne i din webbläsare.
