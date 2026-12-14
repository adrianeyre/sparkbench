## title

At tænde og slukke for store belastninger

## summary

Et lille signal styrer et relæ, og relæet tænder og slukker for en separat belastning.

## overview

En pin eller en knap kan kun give en lille strøm. En lampe, en motor eller en varmeovn skal bruge meget mere. Derfor bruger vi en **kontakt, som et andet kredsløb styrer**.

Der er to hovedmåder.

- En **transistor** har ingen bevægelige dele. Den er hurtig og lille. Men den lader kun strømmen gå én vej, og den har et lille spændingsfald.
- Et **relæ** er en spole, der trækker en metalkontakt. Der sidder en rigtig kontakt indeni. Det holder belastningen adskilt fra signalet. Det er langsommere, og det klikker.

Her tænder en transistor for relæets spole. Relæets kontakter tænder så for lysene. Det viser, hvordan de to ideer arbejder sammen.

## components

- **DC-forsyning**: 5 V.
- **Trykknap**: det lille signal.
- **Basismodstand**: 4,7 kΩ.
- **NPN-transistor**: tænder for relæets spole.
- **Relæ**: spolen trækker en kontakt over. COM er den midterste kontakt. NC er sluttet i hvile. NO sluttes, når spolen er tændt.
- **Frihjulsdiode**: over spolen, så den fanger spændingsstødet.
- **To LED'er**: rød på NC og grøn på NO. Hver har en modstand på 330 Ω.

## circuit

Tryk på **Kør**. Relæet er i hvile, så det røde lys er tændt.

Hold knappen nede. Transistoren åbner, spolen får strøm, og kontakten skifter. Rød går ud, og grøn lyser.

Slip. Relæet falder tilbage, og rød kommer tilbage. Du kan måske se dioden fange stødet.

## maths

Knappen skal kun bære basisstrømmen:

$$ I_B = (V − 0.7) / R_B $$

Det er cirka {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. Spolen tager langt mere, cirka 70 mA. Transistoren dækker forskellen.

Relæets kontakter kan bære op til 10 A. Så et lille tryk tænder for en belastning, der er mange gange større, end knappen selv kunne klare. Belastningens kredsløb har også sin egen vej, adskilt fra spolen.

## deeper:thyristor

En **thyristor** er en kontakt, der låser. Et lille pulsstød tænder den, og den bliver ved med at lede, indtil strømmen stopper. Den bruges til store belastninger, for eksempel lysdæmpere til lysnettet. Denne simulator har ikke en thyristor endnu, så et relæ eller en transistor klarer opgaven her.
