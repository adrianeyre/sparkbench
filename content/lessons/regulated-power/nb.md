## title

Regulert strøm

## summary

En 7805-regulator gjør en ujevn forsyning om til stødige 5 V.

## overview

Et batteri gir ikke en jevn spenning. Den synker sakte mens batteriet går tomt. En stikkontaktforsyning kan også svinge. Mange kretser trenger den samme spenningen hele tiden.

En **spenningsregulator** løser dette. 7805 tar inn en høyere spenning og gir ut stødige 5 V, så lenge inngangen holder seg litt over 5 V.

Det koster noe. Regulatoren holder bare igjen den ekstra spenningen. Den gjør det ekstra om til varme. Dette kalles **bortkastet effekt**. Jo større forskjell mellom inn og ut, desto mer varme.

Regulatoren trenger også en **dropout**. Inngangen må være litt høyere enn utgangen, ellers synker utgangen også.

## components

- **DC-forsyning**: 9 V til å begynne med. Du kan endre den.
- **Kondensator**: 100 µF på inngangen. Den jevner ut plutselige endringer.
- **7805-regulator**: tre pinner. Inngangen, jorden og en stødig 5 V-utgang.
- **Liten kondensator**: 100 nF på utgangen. Den holder utgangen rolig.
- **Motstand**: 330 Ω, så LED-en er trygg.
- **LED**: grønn. Den er lasten.

## circuit

Trykk **Kjør**. Den grønne LED-en lyser med stødige 5 V.

Velg forsyningen og endre **Spenning**. Ved 12 V ser LED-en helt lik ut. Regulatoren klarer det.

Senk den nå til 5 V. LED-en blir svakere. Inngangen er for lav til at regulatoren kan holde 5 V. Det er dropout.

## maths

LED-en har omtrent 2 V over seg. Resten ligger over motstanden:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Akkurat nå går det {{ I(led-resistor) }}. Regulatoren dropper den ekstra spenningen. Den kaster bort:

$$ P = (Vin − 5) × I $$

Med {{ supply.voltage }} inn er det omtrent {{ (supply.voltage - 5) * I(led-resistor) : W }}. Bare {{ 5 * I(led-resistor) : W }} når lasten.

## deeper:dropout

En 7805 trenger omtrent 2 V mer på inngangen enn den gir ut. Så en 7805 trenger minst 7 V inn. En **low-dropout**-regulator trenger bare noen tiendedels volt mer. Derfor brukes de med batterier: de fortsetter å virke mens batteriet går tomt, og kaster bort mindre.
