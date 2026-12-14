<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **PMS5003** telt de deeltjes in de lucht. Een kleine ventilator zuigt lucht door zijn metalen doosje langs een laser, en een lichtsensor telt de flitsjes als stofjes, rook en stuifmeel erdoorheen zweven. Uit de tellingen berekent hij PM1.0, PM2.5 en PM10: de massa van deeltjes kleiner dan 1, 2,5 en 10 duizendste millimeter in elke kubieke meter (µg/m³).

Hij stuurt één keer per seconde een bericht van 32 bytes via serieel op 9600 baud (actieve modus), of wanneer erom gevraagd wordt (passieve modus). Zijn ventilator heeft 5 V nodig, maar zijn seriële pinnen gebruiken 3,3 V. SET laag laat hem slapen; RESET laag start hem opnieuw. Na het aanzetten of wakker worden heeft de ventilator ongeveer 30 seconden nodig om op gang te komen voordat de metingen kloppen.

Hij past bij luchtkwaliteitsmonitors die waarschuwen voor rook, stuifmeel of uitlaatgassen.
