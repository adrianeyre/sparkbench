<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ISD1820** is een spraakrecorder op een klein printje. Houd **REC** HIGH en hij neemt op wat zijn microfoon hoort, tot 10 seconden lang. Daarna speelt een stijgende flank op **PLAYE** het hele bericht één keer af, en **PLAYL** speelt het zolang hij HIGH wordt gehouden. **FT** (feed-through) stuurt de microfoon direct naar de luidspreker, als een piepkleine omroepinstallatie. Het bericht blijft in het geheugen van de chip als de stroom uitgaat.

Het printje heeft een rij van zes pinnen (VCC, GND, REC, PLAYE, PLAYL en FT), de ronde microfoon, drie knoppen die hetzelfde doen als de pinnen REC, PLAYE en PLAYL, een rode led die brandt tijdens het opnemen, en twee pinnen voor zijn kleine luidspreker van 8 Ω. Hij werkt op 3 tot 5 V. Elke stuurpin is binnenin omlaaggetrokken, dus een drukknop naar VCC, of een uitgangspin van een board, bedient hem.

Op de werkbank stel je met **Geluid bij de microfoon** in wat de microfoon hoort: de toonhoogte van het geluid ervoor. Verschuif hem terwijl REC wordt vastgehouden, en de opname volgt je veranderingen. Hij past bij pratende deurbellen, wenskaarten, speelgoed en gesproken herinneringen.
