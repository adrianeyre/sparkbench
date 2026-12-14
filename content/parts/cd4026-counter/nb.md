<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4026** er en titeller som driver et 7-segmentdisplay helt selv. Koble utgangene a til g til et display med felles katode.

Hver gang CLK går fra lav til høy, teller den opp én og viser det nye sifferet. Etter 9 viser den 0 igjen.

DEI må være høy for at displayet skal lyse. CO går høy når den går fra 9 til 0, så den kan gi klokke til brikken for neste siffer. RST høy setter den til 0.

Den er en CMOS-brikke som går på 3 V til 15 V. Utgangene er svake, så et display på den lyser svakt, men trenger ingen motstander.
