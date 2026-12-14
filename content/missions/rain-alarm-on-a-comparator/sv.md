## title

Regnlarm med en komparator

## summary

En komparator håller koll på en regnsensor och tänder en LED när sensorn blir blöt. Två kretsar kan göra det här jobbet.

## complete

Ditt regnlarm fungerar. Komparatorn frågar bara vilken ingång som är högst. När den blöta sensorn lyfter −-ingången över 4,5 V-referensen dras utgången lågt och LED:en lyser. En LM393 eller en LM2903 kan göra det här jobbet.

## step:add-comparator

En referens på 4,5 V och en regnsensor är klara. Lägg till en **dubbel komparator**. En **LM393** är en bra början. En **LM2903** går också bra. Dess matningsben (**vcc**) går till den röda kabeln och dess **gnd**-ben till den svarta kabeln. Dess +-ingång går vid referensen. Dess −-ingång går vid regnsensorn.

## step:add-led

Lägg till en **LED** från 1 kΩ-motståndet till komparatorns utgång. Dess långa ben vetter mot motståndet. Tryck på **Kör**. Det är torrt, så LED:en är av. Markera regnsensorn och skjut **Fukt** uppåt till 80.

## hint:needs-comparator

Dra en dubbel komparator från lådan **Delar**. En LM393 är ett bra val.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:no-power

Komparatorns **vcc**-ben måste dela kolumn med den röda kabeln. Dess **gnd**-ben går till den svarta kabeln.

## hint:minus-not-on-sensor

Komparatorns −-ingång måste dela kolumn med regnsensorns nedre ben, där 10 kΩ-motståndet sitter.

## hint:reference-wrong

+-ingången ska ligga på ungefär 4,5 V. Kontrollera att den delar kolumn med de två 10 kΩ-motstånden som bildar referensen.

## hint:led-not-to-output

Motståndet och LED:en måste bilda en kedja från den röda kabeln till komparatorns utgång, med LED:ens korta ben vid utgången.

## hint:led-current

LED:en gör inte vad den ska än.

## hint:still-dry

LED:en är mörk. Gör sensorn blöt: markera den och höj **Fukt** medan Kretsen går.

## deeper:open-collector

De här komparatorerna har en open-collector-utgång. Den kan bara dra nedåt. När − är högre än + kopplar den utgången till 0 V och LED:en lyser. Annars släpper den, och LED:en har ingen väg. Torr är sensorn ungefär 40 kΩ och − ligger nära 1,8 V. Vid 80 % fukt sjunker den till ungefär 4 kΩ och − stiger till ungefär 6,4 V.
