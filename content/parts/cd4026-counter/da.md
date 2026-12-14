<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4026** er en dekadetæller, der selv driver et 7-segment-display. Forbind dens udgange a til g til et display med fælles katode.

Hver gang CLK går fra lav til høj, tæller den én op og viser det nye ciffer. Efter 9 viser den 0 igen.

DEI skal være høj, for at displayet lyser. CO går høj, når den går fra 9 til 0, så den kan give klokke til chippen for det næste ciffer. Høj på RST sætter den til 0.

Den er en CMOS-chip, der kører fra 3 V til 15 V. Dens udgange er svage, så et display på den lyser svagt, men behøver ingen modstande.
