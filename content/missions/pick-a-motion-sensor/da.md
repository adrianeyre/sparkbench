## title

Vælg en bevægelsessensor

## summary

En PIR eller en mini-PIR hæver sit udgangssignal, når noget varmt bevæger sig tæt på. Tænd en LED med den.

## complete

Dit bevægelseslys virker. Når intet bevæger sig, bliver modulets OUT-ben lavt. Når nogen kommer inden for rækkevidde, bliver OUT højt, og LED'en lyser. En PIR mærker kropsvarme, der bevæger sig.

## step:add-module

Tilføj et **bevægelsessensor**-modul. **PIR-bevægelsessensoren** eller **Mini-PIR-sensoren** duer. Dens VCC går ved den røde ledning, dens GND ved den sorte ledning og dens OUT ved 330 Ω-modstanden. Tryk på **Kør**. Der er ingen i nærheden, så LED'en forbliver mørk.

## step:someone-comes

Vælg modulet, og sæt **Afstand til forhindring** ned til 100 cm, som om nogen gik hen til det. LED'en lyser.

## tip:someone-comes

Vælg modulet, og træk så **Afstand til forhindring** ned, mens kredsløbet kører.

## hint:needs-module

Træk et **bevægelsessensor**-modul fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:vcc-not-to-plus

Modulets VCC skal dele kolonne med den røde ledning.

## hint:gnd-not-to-minus

Modulets GND skal dele kolonne med den sorte ledning.

## hint:out-not-to-led

Modulets OUT skal dele kolonne med 330 Ω-modstanden.

## hint:led-dark

LED'en lyser, men der er ingen i nærheden. Tjek, at OUT ikke er forbundet til den røde ledning.

## hint:led-lit-early

LED'en lyser, men der er ingen i nærheden. Tjek, at OUT ikke er forbundet til den røde ledning.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:nobody-near

LED'en er stadig mørk. Vælg modulet, og sæt **Afstand til forhindring** ned til 100 cm.

## deeper:three-kinds

En PIR-sensor (passiv infrarød) holder øje med en varm krop, der bevæger sig på tværs af dens synsfelt. Mini-PIR'en gør det samme i et mindre hus. Radarmodulet RCWL-0516 er anderledes: Det sender radiobølger ud og lytter efter bevægelse i det, der kastes tilbage, så det kan se gennem tynde vægge og plast, hvilket en PIR ikke kan.
