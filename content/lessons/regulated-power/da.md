## title

Reguleret strøm

## summary

En 7805-regulator gør en ujævn forsyning til en stabil 5 V.

## overview

Et batteri giver ikke en stabil spænding. Den falder langsomt, mens det løber tør. En stikkontaktforsyning kan også svinge. Mange kredsløb har brug for den samme spænding hele tiden.

En **spændingsregulator** løser det. 7805 tager en højere spænding ind og giver en stabil 5 V ud, så længe indgangen holder sig lidt over 5 V.

Der er en pris. Regulatoren holder bare den ekstra spænding tilbage. Den laver det ekstra om til varme. Det kaldes **spildt effekt**. Jo større forskel mellem ind og ud, jo mere varme.

Regulatoren har også brug for et **dropout**. Indgangen skal være lidt højere end udgangen, ellers falder udgangen også.

## components

- **DC-forsyning**: 9 V til at starte med. Du kan ændre den.
- **Kondensator**: 100 µF på indgangen. Den glatter pludselige ændringer ud.
- **7805-regulator**: tre ben. Indgangen, jorden og en stabil 5 V-udgang.
- **Lille kondensator**: 100 nF på udgangen. Den holder udgangen rolig.
- **Modstand**: 330 Ω, så LED'en er sikker.
- **LED**: grøn. Den er belastningen.

## circuit

Tryk på **Kør**. Den grønne LED lyser med stabil 5 V.

Vælg forsyningen, og ændr dens **Spænding**. Ved 12 V ser LED'en præcis ens ud. Regulatoren klarer det.

Sænk den nu til 5 V. LED'en bliver svagere. Indgangen er for lav til, at regulatoren kan holde 5 V. Det er dropout.

## maths

LED'en har cirka 2 V over sig. Resten ligger over modstanden:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Lige nu løber der {{ I(led-resistor) }}. Regulatoren dropper den ekstra spænding. Den spilder:

$$ P = (Vin − 5) × I $$

Med {{ supply.voltage }} ind er det cirka {{ (supply.voltage - 5) * I(led-resistor) : W }}. Kun {{ 5 * I(led-resistor) : W }} når frem til belastningen.

## deeper:dropout

En 7805 har brug for cirka 2 V mere på indgangen, end den giver ud. Så en 7805 skal have mindst 7 V ind. En **low-dropout**-regulator har kun brug for nogle få tiendedele volt mere. Derfor bruges de med batterier: de bliver ved med at virke, mens batteriet løber tør, og de spilder mindre.
