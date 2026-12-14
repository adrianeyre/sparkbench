<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MH-Z19** måler kuldioxid (CO₂) med infrarødt lys (NDIR): CO₂ opsuger én farve infrarødt, så jo mindre af det lys, der kommer igennem dens guldfarvede kammer, jo mere CO₂ er der. Den måler 400 til 5000 ppm. Frisk udeluft er ca. 420 ppm; et indelukket klasseværelse kan komme over 1500.

Den svarer på kommandoer på 9 byte over seriel ved 9600 baud (3,3 V-niveauer, så den virker med både 5 V- og 3,3 V-boards) og giver også niveauet som PWM: høj i 2 ms plus 1 ms for hver 5 ppm i hver cyklus på 1004 ms, læst med pulseIn. Den skal have 5 V og forvarmer i ca. et minut og viser 400 ppm indtil da. Holdes HD lav i 7 sekunder, sættes det nuværende niveau som 400 ppm.

Den passer til CO₂-målere, der fortæller et rum, hvornår det er tid til at åbne et vindue.
