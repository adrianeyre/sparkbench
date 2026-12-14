## title

Vælg et relæ

## summary

Et relæ er en kontakt, der styres af en magnet. Dets spole skal have den rigtige spænding: 3, 5, 12 eller 24 V.

## complete

Spolen klikkede relæet om, og kontakterne tændte LED’en. Et 3 V-, 5 V-, 12 V- eller 24 V-relæ virker alle sammen, men hver især skal have en forsyning, der passer til spolen. Spolen og kontakterne er ikke forbundet, så et lille kredsløb kan styre et andet.

## step:add-relay

En grøn LED med en 1 kΩ-modstand sidder på boardet. Tilføj et **relæ**. Dets **C1**-ben går ved den røde ledning og dets **C2**-ben ved den sorte ledning. Dets **COM**-ben går ved den røde ledning, og dets **NO**-ben til modstanden. Brug **12 V-relæet**, eller et andet: **3 V**, **5 V** eller **24 V**.

## step:match-coil

Vælg **DC-forsyning** og sæt dens **Spænding** til at passe til relæets spole: 12 V til 12 V-relæet. Tryk på **Kør**. Relæet klikker om, og LED’en lyser.

## tip:match-coil

Vælg **DC-forsyning** og sæt dens **Spænding** til at passe til relæets spole. Tryk på **Kør**.

## hint:needs-relay

Træk et relæ fra skuffen **Dele** over på boardet.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:coil1-not-to-plus

Relæets C1-ben skal dele kolonne med den røde ledning.

## hint:coil2-not-to-minus

Relæets C2-ben skal dele kolonne med den sorte ledning.

## hint:com-not-to-plus

Relæets COM-ben skal dele kolonne med den røde ledning.

## hint:no-not-to-lamp

Relæets NO-ben skal dele kolonne med modstandens frie ben.

## hint:coil-current

Spolens strøm er ikke rigtig endnu.

## hint:coil-weak

Der løber næsten ingen strøm gennem spolen. Sidder spolen henover den røde og den sorte ledning?

## hint:lamp-current

LED’ens strøm er ikke rigtig endnu.

## hint:lamp-dark

LED’en er mørk, så relæet har ikke klikket om. Sæt **DC-forsyning**ens spænding til at passe til relæets spole.

## deeper:coil-voltages

Et relæs spole virker som en modstand. En 5 V-relæspole er omkring 70 Ω, så den tager omkring 70 mA ved 5 V. En 12 V-spole er omkring 400 Ω og tager 30 mA. En 24 V-spole er omkring 1600 Ω og tager 15 mA. Et relæ skal bruge omkring tre fjerdedele af spolespændingen for at trække, og slipper ved omkring en tiendedel.
