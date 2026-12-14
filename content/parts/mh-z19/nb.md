<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MH-Z19** måler karbondioksid (CO₂) med infrarødt lys (NDIR): CO₂ tar opp én farge av infrarødt, så jo mindre av det lyset som kommer gjennom det gullfargede kammeret, jo mer CO₂ er det. Den leser 400 til 5000 ppm. Frisk uteluft er omtrent 420 ppm; et tett klasserom kan gå over 1500.

Den svarer på kommandoer på 9 byte over seriell på 9600 baud (3,3 V-nivåer, så den virker med både 5 V- og 3,3 V-kort) og gir også nivået som PWM: høy i 2 ms pluss 1 ms for hver 5 ppm i hver syklus på 1004 ms, som du leser med pulseIn. Den trenger 5 V og varmes opp i omtrent et minutt, og leser 400 ppm til da. Holder du HD lav i 7 sekunder, settes nivået akkurat nå som 400 ppm.

Den passer til CO₂-målere som sier fra når det er på tide å åpne et vindu.
