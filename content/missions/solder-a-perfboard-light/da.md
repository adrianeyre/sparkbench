## title

Lod et lys på et hulprintkort

## summary

Et hulprintkort har ingen skjulte forbindelser. Lod en modstand og en LED på det, forbind deres Pads og tænd LED'en.

## complete

Din LED lyser. På et hulprintkort er intet forbundet, før du forbinder det. Loddesamlinger fastgør hvert ben til sin Pad. Loddebroer forbinder en Pad med den næste. Strømmen gik fra batteriet, gennem modstanden og LED'en og tilbage.

## step:solder-resistor

Et **hulprintkort** er et kort med kobber-Pads. I modsætning til et breadboard er ingen Pads forbundet indeni. Batteriets røde ledning ender på Pad **b1**. Modstanden står på Pads **a1** og **a5**.

Vælg modstanden og tryk på **Lod** for at fastgøre begge ben. Vælg så værktøjet **Loddebro** og klik på Pad **b1** og derefter Pad **a1**. Det forbinder den røde ledning med modstanden. Tryk på **Loddebro** igen for at stoppe.

## tip:solder-resistor

Vælg modstanden, tryk på **Lod**, og brug så værktøjet **Loddebro** til at forbinde Pad b1 med Pad a1.

## step:join-led

LED'en står på Pads **a6** og **a7**. Dens lange ben (anoden) er på **a6**. Vælg LED'en og tryk på **Lod**. Brug så værktøjet **Loddebro** til at forbinde Pad **a5** med Pad **a6**. Modstanden fører nu strøm til LED'en.

## tip:join-led

Vælg LED'en, tryk på **Lod**, og brug så værktøjet **Loddebro** til at forbinde Pad a5 med Pad a6.

## step:close-loop

Der er en ledning tilbage: batteriets sorte ledning ender på Pad **b7**. Brug værktøjet **Loddebro** til at forbinde Pad **a7** med Pad **b7**. Det lukker sløjfen.

## tip:close-loop

Brug værktøjet **Loddebro** til at forbinde Pad a7 med Pad b7.

## step:run-it

Tryk på **Kør**. LED'en skulle gerne lyse. En LED er glad for en strøm mellem 5 og 20 mA.

## tip:run-it

Tryk på **Kør**. Hvis den ikke lyser, så tjek, at hvert ben er loddet fast.

## hint:resistor-not-joined

Den røde ledning skal nå modstanden. Lod begge modstandens ben, og lav så en loddebro fra Pad b1 til Pad a1.

## hint:led-not-joined

Modstanden og LED'en skal være forbundet. Lod LED'ens ben, og lav så en loddebro fra Pad a5 til Pad a6.

## hint:loop-not-closed

Sløjfen er ikke lukket endnu. Lav en loddebro fra Pad a7 til Pad b7, og tjek, at LED'ens korte ben er loddet fast.

## hint:led-current

Strømmen gennem LED'en er ikke i det sikre område endnu.

## hint:led-dark

Der løber næsten ingen strøm. Tryk på **Kør**, og tjek, at alle ben er loddet fast.

## hint:too-bright

Der løber for meget strøm. Vælg modstanden og vælg en større værdi, for eksempel 470 Ω.

## deeper:why-solder

På et breadboard holder fjedrende klemmer hvert ben og forbinder hullerne i en stribe. Det er hurtigt, men ikke varigt. På et hulprintkort er smeltet loddetin både lim og ledning. En samling holder et ben fast til sin Pad for altid, og en bro fører strøm fra en Pad til den næste.

Loddetin er en blanding af metaller, der smelter ved lav varme. Det flyder ud over kobberet og stivner. En god samling er skinnende. En mat, klumpet en kan måske ikke lede strøm, og det kaldes en kold samling.
