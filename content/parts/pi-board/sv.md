<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **Pi-liknande enkortsdator** är en liten men komplett dator, byggd kring BCM2711-chipet. Här kör den ett Python-program efter en kort uppstart.

Den ligger bredvid kopplingsdäcket. Dess kontaktpinnar arbetar med 3,3 V och använder BCM-nummer, så GPIO 17 är LED(17) i kod. Den har också ett USB-uttag som du kan koppla till ett annat korts.

Använd den för att köra Python som styr LED, knappar och motorer med biblioteket gpiozero, och för att prata med ett mikrokontrollerkort via USB med seriell kommunikation.
