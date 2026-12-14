## title

En Zenerreferens

## summary

En Zenerdiod håller en stadig spänning. Varje Zener har sitt eget värde, som 3,3 V, 5,1 V eller 12 V.

## complete

Zenern höll en stadig spänning över sig, och motståndet tog resten av de 18 V. Varje Zener håller sitt eget tal: en på 3,3 V håller ungefär 3,3 V, en på 12 V ungefär 12 V. En TVS-diod är en tålig Zener som skyddar en krets mot spänningstoppar.

## step:add-zener

Källan är en **likströmskälla** inställd på 18 V. Ett 470 Ω-motstånd leder till en tom kolumn. Lägg till en **Zenerdiod** från den kolumnen till −, bakvänt: dess rand går mot motståndet. En **5,1 V Zener** är en bra början. En **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V** Zener eller en **TVS-diod** går också bra. Tryck på **Kör**.

## step:add-led

Lägg till **lysdioden** efter 1 kΩ-motståndet. Dess långa ben går vid motståndet. Tryck på **Kör**. Lysdioden lyser av den stadiga spänning som Zenern skapar.

## hint:needs-zener

Dra en Zenerdiod från lådan **Delar** till kortet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:zener-not-to-minus

Zenerns släta ände (anoden) måste förbindas med −skenan.

## hint:zener-not-to-resistor

Zenerns rand (katoden) måste dela kolumn med 470 Ω-motståndet.

## hint:zener-current

Zenerns ström stämmer inte än.

## hint:zener-not-holding

Zenern leder inte i backriktningen. Dess rand måste vara vänd mot motståndet, och källan måste vara 18 V.

## hint:zener-voltage

Spänningen över Zenern stämmer inte än.

## hint:zener-high

Spänningen är för hög. Sitter Zenern åt rätt håll?

## hint:needs-led

Dra en lysdiod från lådan **Delar** till kortet.

## hint:led-not-in-place

Lysdioden går från 1 kΩ-motståndet till −, med det långa benet vid motståndet.

## hint:led-current

Lysdiodens ström stämmer inte än.

## hint:led-dark

Lysdioden är mörk. Sitter den åt rätt håll?

## hint:supply-not-18

Markera källan och sätt dess **Spänning** till 18 V.

## deeper:zener-share

Bakvänd fungerar en Zener som vilken diod som helst: den leder vid ungefär 0,7 V. Åt rätt håll blockerar den tills spänningen över den når sitt märkvärde, sedan leder den kraftigt och håller den spänningen. Motståndet tar skillnaden: för en 5,1 V Zener på 18 V har 470 Ω-motståndet 12,9 V över sig, så ungefär 27 mA flyter.
