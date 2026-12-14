## title

Mørkelys på en dobbel operasjonsforsterker

## summary

Enhver dobbel operasjonsforsterker kan fungere som komparator. Bruk en til å tenne en LED når en lyssensor ser mørke.

## complete

Mørkelyset ditt fungerer. Operasjonsforsterkeren har ingen tilbakekobling, så den spør bare hvilken inngang som er høyest. Når lyssensorens side stiger over dreieknappens side, hopper utgangen opp og LED-en tennes. En LM358, TL072, NE5532, MCP6002 eller LM2904 kunne gjort denne jobben.

## step:add-op-amp

Dette kortet går på 5 V. Legg til en **dobbel operasjonsforsterker**. En **LM358** er en god start. En **TL072**, **NE5532**, **MCP6002** eller **LM2904** går også bra. Tell pinnene fra hakket: pinne 8 går til den røde ledningen og pinne 4 til den svarte. Pinne 3 (+) går ved lyssensoren. Pinne 2 (−) går ved dreieknappens midterste ben. Trykk på **Kjør**.

## step:add-led

Legg til en **LED** fra 330 Ω-motstanden til den svarte ledningen. Det lange benet vender mot motstanden. Trykk på **Kjør**. Rommet er lyst, så LED-en er av. Velg lyssensoren og skyv **Lysnivå** ned til 1 lux.

## hint:needs-op-amp

Dra en dobbel operasjonsforsterker fra skuffen **Deler**. En LM358 er et godt valg.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:no-power

Pinne 8 må dele kolonne med den røde ledningen. Pinne 4 må dele kolonne med den svarte ledningen.

## hint:plus-not-on-sensor

Pinne 3 (+-inngangen på den første operasjonsforsterkeren) må dele kolonne med lyssensoren.

## hint:minus-not-on-knob

Pinne 2 (−-inngangen på den første operasjonsforsterkeren) må dele kolonne med dreieknappens midterste ben.

## hint:led-not-on-output

Motstanden og LED-en må danne en kjede fra pinne 1, utgangen, til den svarte ledningen. LED-ens lange ben vender mot motstanden.

## hint:led-current

LED-en gjør ikke det den skal ennå.

## hint:still-bright

LED-en er mørk. Gjør det mørkt: velg lyssensoren og senk **Lysnivå** mens kretsen kjører.

## deeper:low-supply

Alle doble operasjonsforsterkere her har de samme åtte bena, så de kan byttes fritt. Sjekk likevel forsyningen. MCP6002 er en 5,5 V-komponent. Den ville tatt skade av 9 V. Derfor går dette kortet på 5 V, som alle godtar. MCP6002 kan også svinge utgangen nesten helt ut til hver skinne. En LM358 eller LM2904 stopper omtrent 1,5 V under forsyningen.
