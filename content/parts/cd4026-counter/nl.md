<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **CD4026** is een decadeteller die zelf een 7-segmentendisplay aanstuurt. Verbind zijn uitgangen a tot g met een display met gemeenschappelijke kathode.

Elke keer dat CLK van laag naar hoog gaat, telt hij er één bij en toont hij het nieuwe cijfer. Na 9 toont hij weer 0.

DEI moet hoog zijn om het display te laten branden. CO wordt hoog als hij van 9 naar 0 gaat, zodat hij de chip van het volgende cijfer een klok kan geven. RST hoog zet hem op 0.

Het is een CMOS-chip die op 3 V tot 15 V werkt. Zijn uitgangen zijn zwak, dus een display eraan is zwak verlicht, maar heeft geen weerstanden nodig.
