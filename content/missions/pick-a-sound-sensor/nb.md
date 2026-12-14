## title

Velg en lydsensor

## summary

En lydsensormodul hever utgangen når den hører en høy lyd. Bruk den til å få en LED til å blinke når du klapper.

## complete

Klappelyset ditt virker. Mikrofonen i modulen lytter, og OUT går høy når lyden passerer nivået. LED-en lyser mens OUT er høy. En bankesensor er laget for å høre et bank på en flate og trekker i stedet utgangen lavt, så LED-en ville gått den andre veien.

## step:add-module

Legg til en **lydsensor**-modul. **Lydsensor** eller **Stor lydsensormodul** går. VCC går ved den røde ledningen, GND ved den svarte ledningen og OUT ved 330 Ω-motstanden. Trykk **Kjør**. Det er stille i rommet, så LED-en forblir mørk.

## step:clap

Velg modulen og senk **Stillhet** til 10 %, som om noen klappet. LED-en lyser.

## tip:clap

Velg modulen, og skyv deretter **Stillhet** ned mens kretsen kjører.

## hint:needs-module

Dra en **lydsensor**-modul fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:vcc-not-to-plus

VCC på modulen må dele kolonne med den røde ledningen.

## hint:gnd-not-to-minus

GND på modulen må dele kolonne med den svarte ledningen.

## hint:out-not-to-led

OUT på modulen må dele kolonne med 330 Ω-motstanden.

## hint:led-dark

LED-en lyser, men det er stille i rommet. Sjekk at OUT ikke er koblet til den røde ledningen.

## hint:led-lit-early

LED-en lyser, men det er stille i rommet. Sjekk at OUT ikke er koblet til den røde ledningen.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:too-quiet

LED-en er fortsatt mørk. Velg modulen og senk **Stillhet** til 10 %.

## deeper:sensitivity-dial

En ekte lydmodul har en liten skive som bestemmer hvor høy en lyd må være. Her står stimulusen **Stillhet** for lydnivået: lav stillhet betyr høy støy. Lydsensoren bytter ved 40 %, den store ved 60 % og bankesensoren ved 20 %.
