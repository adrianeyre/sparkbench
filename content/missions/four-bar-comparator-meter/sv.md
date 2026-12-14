## title

Fyrstegsmätare med komparatorer

## summary

En fyrdubbel komparator tänder fler lysdioder när en ratt vrids upp. Två kretsar kan göra det här jobbet.

## complete

Din mätare fungerar. Varje komparator ställer en fråga: är ratten över mitt steg? När den är det drar utgången lågt och lysdioden tänds. En LM339 eller en LM2901 skulle göra det här jobbet.

## step:add-comparator

En ratt och en stege av fem 10 kΩ-motstånd är klara. Lägg till en **fyrdubbel komparator**. En **LM339** är en bra början. En **LM2901** går också bra. Stift 3 går till den röda kabeln och stift 12 till den svarta kabeln. Dess fyra −-ingångar (stift 4, 6, 8 och 10) går alla vid rattens mittben. Dess fyra +-ingångar går till stegens fyra steg.

## step:add-leds

Lägg till fyra **lysdioder**, en från varje 1 kΩ-motstånd till sin komparators utgång. Varje långt ben vetter mot sitt motstånd. Tryck på **Kör**. Ratten står på 4,5 V, så de två första lysdioderna tänds. Markera ratten och skjut **Rattens läge** uppåt för att tända fler.

## hint:needs-comparator

Dra en fyrdubbel komparator från lådan **Delar**. En LM339 är ett bra val.

## hint:short-circuit

Plussidan och minussidan är ihopkopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:no-power

Stift 3 måste dela kolumn med den röda kabeln. Stift 12 måste dela kolumn med den svarta kabeln.

## hint:input-not-on-knob

Stift 4, den första komparatorns −-ingång, måste dela kolumn med rattens mittben.

## hint:step-wrong

Stift 5 ska sitta på stegens första steg, ungefär 1,8 V. Kolla att kretsen sitter i rätt kolumner.

## hint:needs-four-leds

Lägg till fyra lysdioder, en för varje komparatorutgång.

## hint:first-not-low

Den första utgången ska dra lågt. Kolla att lysdiodens korta ben sitter på utgången och att ratten står på 4,5 V.

## hint:second-not-low

Den andra utgången ska dra lågt. Kolla att lysdiodens korta ben sitter på utgången och att ratten står på 4,5 V.

## hint:third-not-off

Den tredje utgången ska vara av, eftersom dess steg ligger på 5,4 V, över ratten. Kolla att **Rattens läge** står i mitten.

## deeper:pull-low

En komparators utgång kan bara dra ned. Dess lysdiod hänger från den röda kabeln till utgången, så lysdioden tänds när utgången drar lågt. Det händer när ratten (−) är över steget (+). Stegen ger steg vid 1,8, 3,6, 5,4 och 7,2 V. Vid 4,5 V är två steg passerade.
