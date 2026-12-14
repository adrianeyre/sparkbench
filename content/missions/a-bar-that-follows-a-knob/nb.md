## title

Et søylediagram som følger en knott

## summary

En stripe med 8 adresserbare LED-er lager et søylediagram. Jo lenger du vrir knotten, jo flere LED-er lyser.

## complete

Søylen følger knotten. Stripen er en lang kjede av LED-er på én datatråd. Lengre striper fungerer på samme måte, men de trenger mye mer strøm fra forsyningen.

## step:add-strip

En USB-forsyning gir 5 V til den røde skinnen, og en knott er allerede koblet til **A0**. Kortet har et **C**-program som tenner en søyle. Velg kortet for å lese det.

Legg til **RGB-LED-stripen**, med en **330 Ω motstand** fra **D6** til **DIN**. Legg til en **1000 µF kondensator** over skinnene. Koble **VCC** på stripen til **+** og **GND** til **−**.

## step:turn-it

Trykk på **Kjør**. Med knotten i midten lyser omtrent halvparten av LED-ene i en grønn søyle. Vri knotten opp og ned: søylen vokser og krymper.

## tip:turn-it

Trykk på **Kjør**, og vri så på knotten.

## hint:needs-strip

Dra en **RGB-LED-stripe** fra skuffen **Deler**.

## hint:strip-not-powered

Stripen trenger **VCC** på den røde **+**-skinnen og **GND** på den blå **−**-skinnen.

## hint:needs-capacitor

Legg til en **1000 µF kondensator** over skinnene: **+** til **+**, **−** til **−**.

## hint:strip-dark

For få LED-er lyser. Sjekk at midtpinnen på knotten går til **A0**. Sjekk at **330 Ω motstanden** går fra **D6** til **DIN**, ikke til **DOUT**.

## deeper:current

Hver LED kan ta omtrent 60 mA på full hvit. Åtte LED-er kan ta nesten en halv ampere, og en stripe med 60 LED-er kan ta 3,6 A. Programmet setter en lav lysstyrke, og lange striper trenger sin egen strømforsyning, ikke kortet.
