## title

Beskytt en varmeovn med en automatsikring

## summary

Sett en automatsikring (MCB) i fasen til en varmeovn, med en merkestrøm som passer.

## complete

Automatsikringen bærer hele varmeovnens 8,7 A. Merkestrømmen er høyere, så den blir på. Hvis strømmen noen gang gikk langt over merkestrømmen, ville den løse ut. Arbeid aldri på ekte nettspenning: dette er en simulering.

## step:wire-the-mcb

Legg til en **automatsikring**. Koble L fra forsyningen til **in**-terminalen, og **out**-terminalen til L på varmeovnen.

## step:pick-a-rating

Velg automatsikringen og sjekk at merkestrømmen er minst 10 A. Varmeovnen trekker omtrent 8,7 A. Trykk på **Kjør**.

## tip:wire-the-mcb

Automatsikringen går i fasen, før varmeovnen.

## tip:pick-a-rating

Endre innstillingen for merkestrøm på automatsikringen om du trenger det, og trykk på Kjør.

## hint:mcb-in

Koble L fra forsyningen til in-terminalen på automatsikringen.

## hint:mcb-out

Koble out-terminalen på automatsikringen til L på varmeovnen.

## hint:rating-low

Merkestrømmen er for liten for varmeovnen. Sett automatsikringen til 10 A eller mer.

## hint:heater-cold

Varmeovnen trekker ikke strømmen sin. Kjører kretsen?

## deeper:mcb-curve

En automatsikring løser ikke ut i det øyeblikket den passerer merkestrømmen. Litt over bruker den mange sekunder på å bli varm og løse ut. En stor kortslutning får den til å løse ut med en gang. Da kan en varmeovn slå seg på uten bråk, men en ledning blir likevel ikke varm.
