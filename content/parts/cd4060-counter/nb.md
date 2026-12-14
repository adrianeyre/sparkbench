<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4060** er en teller med sin egen klokke. Legg til to motstander og en kondensator, så tikker den av seg selv.

Sett en motstand fra φŌ (pinne 10) til et koblingspunkt, en kondensator fra φO (pinne 9) til det samme punktet, og en større motstand derfra til φI (pinne 11). Den tikker med omtrent 1 ÷ (2,2 × R × C).

Hver utgang tikker halvparten så fort som den før. Q4 er klokken ÷ 16, og Q14 er ÷ 16 384. Slik blir et raskt tikk til et langsomt blink, eller en lang tidsbryter.

En høy på MR stopper klokken og setter tellingen til 0. Den er en CMOS-brikke som går på 3 V til 15 V.
