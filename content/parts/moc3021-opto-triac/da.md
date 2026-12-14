<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MOC3021** er en opto-TRIAC. Inde i chippen lyser en infrarød LED på en bitte lille TRIAC. Ca. 15 mA gennem LED'en tænder TRIAC'en. Der er ingen ledning mellem de to halvdele, kun lys.

Den er en chip med 6 ben, og en prik markerer ben 1. Ben 1 er LED'ens anode og ben 2 dens katode. Ben 4 og 6 er TRIAC'en. Ben 3 og 5 bruges ikke. LED'en skal have en modstand i serie.

Brug den til at lade et ben på boardet tænde en større TRIAC, f.eks. en BT136, der tænder og slukker en lampe på lysnettet. Lysafstanden holder boardet adskilt fra lysnettet.

På Værkbænken er dette en simulering, så det er sikkert at prøve. Arbejd aldrig på rigtigt lysnet. Det kan dræbe.
