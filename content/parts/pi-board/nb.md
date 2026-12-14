<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **Pi-lignende enkeltkortdatamaskin** er en liten, men komplett datamaskin, bygget rundt BCM2711-brikken. Her kjører den ett Python-program etter en kort oppstart.

Den står ved siden av koblingsbrettet. Pinnene i listen går på 3,3 V og bruker BCM-numre, så GPIO 17 er LED(17) i koden. Den har også en USB-kontakt du kan koble til kontakten på et annet kort.

Bruk den til å kjøre Python som styrer LED-er, knapper og motorer med gpiozero-biblioteket, og til å snakke med et mikrokontrollerkort over USB med seriell.
