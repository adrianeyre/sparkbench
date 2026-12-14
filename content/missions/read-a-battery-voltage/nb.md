## title

Les av batterispenningen

## summary

En spenningssensormodul krymper spenningen fra et batteri slik at et 5 V-kort kan lese den. Legg til en advarsel om lavt batteri.

## complete

Batterivakten din virker. Inne i modulen deler to motstander batteriets spenning med fem, så 9 V blir til 1,8 V på S-pinnen, som kortet kan lese på A0. Programmet ganger med fem for å skrive ut den ekte spenningen, og tenner LED-en når den faller under 7,5 V.

## step:add-led

**Spenningssensormodulen** er allerede på Benken, koblet til batteriet og til pinne **A0** på kortet. Legg til en rød **LED** og en 220 Ω-motstand til advarselen. Motstanden går fra pinne **D13** på kortet til det lange benet på LED-en. Det korte benet går ved den svarte ledningen. Trykk **Kjør**. Batteriet er friskt, så LED-en forblir mørk.

## step:flatten-the-battery

Velg batteriet og senk **Spenning** til 6 V, som om det gikk tomt. Kortet skriver ut den nye spenningen og LED-en lyser.

## tip:flatten-the-battery

Velg batteriet, og senk deretter innstillingen **Spenning** mens kretsen kjører.

## hint:needs-led

Dra en **LED** fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:s-not-on-a0

S-ledningen på modulen må nå pinne **A0** på kortet. Den er allerede koblet: ikke flytt den.

## hint:led-not-on-d13

Motstanden og LED-en må danne en kjede fra pinne **D13** på kortet til den svarte ledningen. Det lange benet på LED-en vender mot motstanden.

## hint:led-dark

LED-en lyser, men batteriet er friskt. Sjekk bena på LED-en.

## hint:led-lit-early

LED-en lyser, men batteriet er friskt. Sjekk bena på LED-en.

## hint:no-reading

Kortet har ikke skrevet ut noen spenning. Trykk **Kjør** og vent et øyeblikk.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:battery-still-good

LED-en er mørk. Velg batteriet og senk **Spenning** under 7,5 V.

## deeper:divide-by-five

De to motstandene i modulen er 30 kΩ og 7,5 kΩ. Den lille tar en femtedel av spenningen. Opptil 25 V gir opptil 5 V på S, så modulen leser opptil 25 V på et 5 V-kort. Koble aldri + fra et batteri rett til en pinne på et kort.
