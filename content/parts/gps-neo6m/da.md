<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**NEO-6M GPS-modulet** regner ud, hvor det er, ud fra signalerne fra satellitter over det. Én gang i sekundet sender det, hvad det ved, som tekstlinjer kaldet NMEA-sætninger over seriel ved 9600 baud: klokkeslættet, datoen, bredde- og længdegrad og hvor mange satellitter, det kan se. Hver sætning begynder med `$` og slutter med en kontrolsum, for eksempel `$GPRMC,093000.00,A,5130.04200,N,…`.

Det sidder på et lille print med en firkantet, lysebrun patchantenne, som skal vende mod himlen. Forbind dets TX til kortets RX (og dets RX til kortets TX, hvis du vil sende det indstillinger), og forbind stellene. Et bibliotek som TinyGPS++ i C eller micropyGPS i Python læser sætningerne for dig.

I simulatoren vælger du, hvor det er, med stimuli **Breddegrad** og **Længdegrad** og hvor mange satellitter, det kan se. Indtil **Satellitfix** er slået til (og det ser mindst tre), sender det klokkeslættet, men ingen position, ligesom et rigtigt modul indendørs.

Det passer til trackere, kort, speedometre og ure, der stiller sig selv efter satellitterne.
