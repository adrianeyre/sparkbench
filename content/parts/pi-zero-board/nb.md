<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Pi Zero-lignende kort** er en bitte liten enkeltkortdatamaskin: en hel datamaskin, med Wi-Fi, på et kort på størrelse med en tyggegummipakke. Det har den samme 40-pinners listen som det Pi-lignende kortet, med 3,3 V GPIO-pinner nummerert med BCM-numrene sine.

Det kjører ett Python-program etter en kort oppstart, som er litt tregere enn på det større Pi-lignende kortet. Styr LED-er, knapper og motorer med `gpiozero`, og nå nettverket med `requests`. Det har ingen analoge innganger, og pinnene må aldri få 5 V.

Det står på benken ved siden av koblingsbrettet. I Sparkbench er nettverket på liksom, inni nettleseren din.
