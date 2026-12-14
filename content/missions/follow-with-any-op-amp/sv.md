## title

Följ med valfri op-förstärkare

## summary

Många enkla op-förstärkare gör samma jobb. Använd vilken som helst för att kopiera spänningen från en ratt och tända en lysdiod.

## complete

Din följare fungerar. Op-förstärkaren kopierar rattens spänning till sin utgång, och lysdioden tar sin ström från op-förstärkaren, inte från ratten. En 741, en TL071, en OP07 eller en CA3140 skulle alla klara det här jobbet.

## step:add-op-amp

Lägg till en enkel **op-förstärkare**. Den klassiska **741** är en bra början. En **TL071**, **OP07** eller **CA3140** går också bra. Dess +ingång sätts vid rattens mittersta ben. Lägg sedan till en **Kabel** från utgången till −ingången. Det är **återkoppling**. Tryck på **Kör**. Utgången kopierar ratten: ungefär 4,5 V.

## step:add-led

Lägg till en **lysdiod** från motståndet på 330 Ω till den svarta kabeln. Dess långa ben vänds mot motståndet. Markera ratten och sätt **Rattens läge** till 0,7. Tryck på **Kör**. Utgången kopierar fortfarande ratten, och lysdioden tänds.

## hint:needs-op-amp

Dra en enkel op-förstärkare från lådan **Delar**. En 741 är ett bra val.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:no-power

Op-förstärkarens +matningspin måste dela kolumn med den röda kabeln. Dess −matningspin går till den svarta kabeln.

## hint:input-not-on-knob

Op-förstärkarens +ingång måste dela kolumn med rattens mittersta ben, släpkontakten.

## hint:no-feedback

Koppla op-förstärkarens utgång till dess −ingång med en Kabel.

## hint:output-wrong

Utgången kopierar inte ratten. Kontrollera återkopplingskabeln och att **Rattens läge** står i mitten.

## hint:led-not-on-output

Motståndet och lysdioden måste bilda en kedja från op-förstärkarens utgång till den svarta kabeln. Lysdiodens långa ben vänds mot motståndet.

## hint:output-sags

Utgången är inte ungefär 6,3 V. Sätt rattens **Rattens läge** till 0,7 och kontrollera att lysdioden inte är kopplad rakt till ratten.

## hint:led-current

Lysdioden gör inte vad den ska än.

## hint:led-dim

Lysdioden är svag. Vrid ratten upp till 0,7 och tryck på **Kör**.

## deeper:single-chips

De här chippen har alla en op-förstärkare inuti och samma ben. De skiljer sig inuti. 741 är den gamla klassikern. TL071 och CA3140 har mycket hög ingångsresistans, så de belastar knappt ratten. OP07 är gjord för pyttesmå fel, så den håller sig noggrann. För en lysdiod och en ratt fungerar vilken som helst.
