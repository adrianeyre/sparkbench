## title

En bjælke, der følger en knap

## summary

En strip med 8 adresserbare LED'er laver en søjlegraf. Jo længere du drejer knappen, jo flere LED'er lyser.

## complete

Bjælken følger knappen. Strippen er en lang kæde af LED'er på én datatråd. Længere strips virker på samme måde, men de skal bruge meget mere strøm fra forsyningen.

## step:add-strip

En USB-forsyning giver 5 V til den røde skinne, og en knap er allerede koblet til **A0**. Boardet har et **C**-program, der tænder en bjælke. Vælg boardet for at læse det.

Tilføj **RGB-LED-strippen** med en **330 Ω modstand** fra **D6** til dens **DIN**. Tilføj en **1000 µF kondensator** over skinnerne. Forbind stripperens **VCC** til **+** og **GND** til **−**.

## step:turn-it

Tryk på **Kør**. Med knappen på midten lyser omkring halvdelen af LED'erne i en grøn bjælke. Drej knappen op og ned: bjælken vokser og skrumper.

## tip:turn-it

Tryk på **Kør**, og drej så knappen.

## hint:needs-strip

Træk en **RGB-LED-strip** fra skuffen **Dele**.

## hint:strip-not-powered

Strippen skal have **VCC** på den røde **+**-skinne og **GND** på den blå **−**-skinne.

## hint:needs-capacitor

Tilføj en **1000 µF kondensator** over skinnerne: **+** til **+**, **−** til **−**.

## hint:strip-dark

For få LED'er lyser. Tjek, at knappens midterben går til **A0**. Tjek, at **330 Ω modstanden** går fra **D6** til **DIN**, ikke til **DOUT**.

## deeper:current

Hver LED kan tage omkring 60 mA ved fuld hvid. Otte LED'er kan tage næsten en halv ampere, og en strip med 60 LED'er kan tage 3,6 A. Programmet indstiller en lav lysstyrke, og lange strips skal have deres egen strømforsyning, ikke boardet.
