## title

Lodd et lys på et hullkort

## summary

Et hullkort har ingen skjulte forbindelser. Lodd en motstand og en LED på det, koble sammen padene og tenn LED-en.

## complete

LED-en din lyser. På et hullkort er ingenting koblet sammen før du kobler det. Loddeskjøter fester hvert ben til padden sin. Loddebroer kobler en pad til den neste. Strømmen gikk fra batteriet, gjennom motstanden og LED-en, og tilbake.

## step:solder-resistor

Et **hullkort** er et kort med kobberpader. I motsetning til et koblingsbrett er ingen pader koblet sammen inni det. Batteriets røde ledning ender på pad **b1**. Motstanden står på padene **a1** og **a5**.

Velg motstanden og trykk på **Lodd** for å feste begge bena. Velg så verktøyet **Loddebro** og klikk på pad **b1**, så pad **a1**. Det kobler den røde ledningen til motstanden. Trykk på **Loddebro** igjen for å stoppe.

## tip:solder-resistor

Velg motstanden, trykk på **Lodd**, og bruk så verktøyet **Loddebro** til å koble pad b1 til pad a1.

## step:join-led

LED-en står på padene **a6** og **a7**. Det lange benet (anoden) er på **a6**. Velg LED-en og trykk på **Lodd**. Bruk så verktøyet **Loddebro** til å koble pad **a5** til pad **a6**. Motstanden mater nå LED-en.

## tip:join-led

Velg LED-en, trykk på **Lodd**, og bruk så verktøyet **Loddebro** til å koble pad a5 til pad a6.

## step:close-loop

Én ledning er igjen: batteriets svarte ledning ender på pad **b7**. Bruk verktøyet **Loddebro** til å koble pad **a7** til pad **b7**. Det lukker sløyfen.

## tip:close-loop

Bruk verktøyet **Loddebro** til å koble pad a7 til pad b7.

## step:run-it

Trykk på **Kjør**. LED-en skal lyse. En LED trives med en strøm mellom 5 og 20 mA.

## tip:run-it

Trykk på **Kjør**. Hvis den ikke lyser, sjekk at hvert ben er loddet fast.

## hint:resistor-not-joined

Den røde ledningen må nå motstanden. Lodd begge motstandens ben, og lag så en loddebro fra pad b1 til pad a1.

## hint:led-not-joined

Motstanden og LED-en må være koblet sammen. Lodd LED-ens ben, og lag så en loddebro fra pad a5 til pad a6.

## hint:loop-not-closed

Sløyfen er ikke lukket ennå. Lag en loddebro fra pad a7 til pad b7, og sjekk at LED-ens korte ben er loddet fast.

## hint:led-current

Strømmen gjennom LED-en er ikke i det trygge området ennå.

## hint:led-dark

Nesten ingen strøm går. Trykk på **Kjør**, og sjekk at alle ben er loddet fast.

## hint:too-bright

For mye strøm går. Velg motstanden og velg en større verdi, for eksempel 470 Ω.

## deeper:why-solder

På et koblingsbrett holder fjærende klemmer hvert ben og kobler hullene i en stripe. Det er raskt, men ikke varig. På et hullkort er smeltet loddetinn både lim og ledning. En skjøt holder et ben fast til padden for alltid, og en bro fører strøm fra en pad til den neste.

Loddetinn er en blanding av metaller som smelter ved lav varme. Det flyter ut over kobberet og stivner. En god skjøt er blank. En matt, klumpete en leder kanskje ikke strøm, og det kalles en kald skjøt.
