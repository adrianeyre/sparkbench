## title

Reglerad ström

## summary

En 7805-regulator gör en ojämn matning till stadiga 5 V.

## overview

Ett batteri ger inte en jämn spänning. Den sjunker sakta när batteriet töms. En nätadapter kan också svaja. Många kretsar behöver samma spänning hela tiden.

En **spänningsregulator** löser det. 7805 tar in en högre spänning och ger ut stadiga 5 V, så länge ingången håller sig lite över 5 V.

Det kostar något. Regulatorn håller bara tillbaka den extra spänningen. Den gör det extra till värme. Det kallas **bortkastad effekt**. Ju större skillnad mellan in och ut, desto mer värme.

Regulatorn behöver också en **dropout**. Ingången måste vara lite högre än utgången, annars sjunker utgången också.

## components

- **Likströmskälla**: 9 V till att börja med. Du kan ändra den.
- **Kondensator**: 100 µF på ingången. Den jämnar ut plötsliga ändringar.
- **7805-regulator**: tre stift. Ingången, jorden och en stadig 5 V-utgång.
- **Liten kondensator**: 100 nF på utgången. Den håller utgången lugn.
- **Motstånd**: 330 Ω, så att lysdioden är säker.
- **LED**: grön. Den är lasten.

## circuit

Tryck på **Kör**. Den gröna lysdioden lyser med stadiga 5 V.

Markera källan och ändra dess **Spänning**. Vid 12 V ser lysdioden precis likadan ut. Regulatorn klarar det.

Sänk den nu till 5 V. Lysdioden blir svagare. Ingången är för låg för att regulatorn ska kunna hålla 5 V. Det är dropout.

## maths

Lysdioden har ungefär 2 V över sig. Resten ligger över motståndet:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Just nu flyter {{ I(led-resistor) }}. Regulatorn släpper den extra spänningen. Den slösar:

$$ P = (Vin − 5) × I $$

Med {{ supply.voltage }} in är det ungefär {{ (supply.voltage - 5) * I(led-resistor) : W }}. Bara {{ 5 * I(led-resistor) : W }} når lasten.

## deeper:dropout

En 7805 behöver ungefär 2 V mer på ingången än den ger ut. Så en 7805 behöver minst 7 V in. En **low-dropout**-regulator behöver bara några tiondels volt mer. Därför används de med batterier: de fungerar vidare medan batteriet töms, och de slösar mindre.
