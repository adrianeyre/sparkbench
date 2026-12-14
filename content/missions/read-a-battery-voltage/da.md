## title

Aflæs et batteris spænding

## summary

Et spændingssensormodul skrumper et batteris spænding, så et 5 V-board kan læse den. Tilføj en advarsel om lavt batteri.

## complete

Din batterivagt virker. Inde i modulet deler to modstande batteriets spænding med fem, så 9 V bliver til 1,8 V på S-benet, som boardet kan læse på A0. Programmet ganger med fem for at skrive den rigtige spænding og tænder LED'en, når den falder under 7,5 V.

## step:add-led

**Spændingssensormodulet** sidder allerede på Værkbænken, koblet til batteriet og til boardets **A0**-ben. Tilføj en rød **LED** og en 220 Ω-modstand til advarslen. Modstanden går fra boardets **D13**-ben til LED'ens lange ben. Det korte ben går ved den sorte ledning. Tryk på **Kør**. Batteriet er friskt, så LED'en forbliver mørk.

## step:flatten-the-battery

Vælg batteriet, og sænk dets **Spænding** til 6 V, som om det løb tør. Boardet skriver den nye spænding, og LED'en lyser.

## tip:flatten-the-battery

Vælg batteriet, og sænk så dets indstilling **Spænding**, mens kredsløbet kører.

## hint:needs-led

Træk en **LED** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den ledning, der forbinder dem.

## hint:s-not-on-a0

Modulets S-ledning skal nå boardets **A0**-ben. Den er allerede koblet: flyt den ikke.

## hint:led-not-on-d13

Modstanden og LED'en skal danne en kæde fra boardets **D13**-ben til den sorte ledning. LED'ens lange ben vender mod modstanden.

## hint:led-dark

LED'en lyser, men batteriet er friskt. Tjek LED'ens ben.

## hint:led-lit-early

LED'en lyser, men batteriet er friskt. Tjek LED'ens ben.

## hint:no-reading

Boardet har ikke skrevet nogen spænding. Tryk på **Kør**, og vent et øjeblik.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:battery-still-good

LED'en er mørk. Vælg batteriet, og sænk dets **Spænding** under 7,5 V.

## deeper:divide-by-five

Modulets to modstande er 30 kΩ og 7,5 kΩ. Den lille tager en femtedel af spændingen. Op til 25 V giver op til 5 V på S, så modulet kan læse op til 25 V på et 5 V-board. Forbind aldrig et batteris + direkte til et boards ben.
