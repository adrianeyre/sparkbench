<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MH-Z19** mäter koldioxid (CO₂) med infrarött ljus (NDIR): CO₂ tar upp en färg av infrarött, så ju mindre av det ljuset som tar sig genom dess guldfärgade kammare, desto mer CO₂ finns det. Den läser 400 till 5000 ppm. Frisk utomhusluft är ungefär 420 ppm; ett instängt klassrum kan gå över 1500.

Den svarar på kommandon på 9 byte via seriell länk i 9600 baud (3,3 V-nivåer, så den fungerar med både 5 V- och 3,3 V-kort) och ger också nivån som PWM: hög i 2 ms plus 1 ms för varje 5 ppm av varje cykel på 1004 ms, läst med pulseIn. Den behöver 5 V och värmer upp i ungefär en minut, och läser 400 ppm tills dess. Att hålla HD låg i 7 sekunder ställer in den nuvarande nivån som 400 ppm.

Den passar för CO₂-mätare som talar om för ett rum när det är dags att öppna ett fönster.
