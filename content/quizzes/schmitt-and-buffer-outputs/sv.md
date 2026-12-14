## title

Schmitt-grindar och buffertar

## summary

Förutsäg utgången från Schmitt-grindar, buffertar och en nivåomvandlare.

## question:not-ls04

En 74LS04 NOT-grind på 5 V har ingången låg och driver en 1 kΩ-last. Ungefär hur stor ström flyter i lasten?

## explain:not-ls04

Låg in ger hög ut. 74LS-utgången beter sig som 100 Ω i serie med 5 V, så strömmen är 5 V ÷ 1100 Ω, ungefär 4,5 mA.

## question:schmitt-hct14

En 74HCT14 Schmitt-inverterare på 5 V har ingången låg. Vilken spänning är det på utgången, med en 10 kΩ-last?

## explain:schmitt-hct14

En Schmitt-inverterare vänder ändå sin ingång. Låg in ger hög ut: ungefär 5 V.

## question:schmitt-ls14

En 74LS14 Schmitt-inverterare på 5 V har ingången låg och driver en 1 kΩ-last. Ungefär hur stor ström flyter i lasten?

## explain:schmitt-ls14

Låg in ger hög ut. Med 74LS-utgångens 100 Ω är strömmen ungefär 5 V ÷ 1100 Ω, eller 4,5 mA.

## question:schmitt-cd40106

En CD40106 Schmitt-inverterare på 5 V har ingången låg. Vilken spänning är det på utgången, med en 10 kΩ-last?

## explain:schmitt-cd40106

Låg in ger hög ut: ungefär 5 V.

## question:schmitt-nand-hc132

En 74HC132 Schmitt-NAND-grind på 5 V har båda ingångarna låga. Vilken spänning är det på utgången, med en 10 kΩ-last?

## explain:schmitt-nand-hc132

NAND är hög om inte båda ingångarna är höga. Båda är låga, så utgången är 5 V.

## question:schmitt-nand-cd4093

En CD4093 Schmitt-NAND-grind på 5 V har en ingång hög och en låg. Vilken spänning är det på utgången, med en 10 kΩ-last?

## explain:schmitt-nand-cd4093

En ingång är låg, så NAND-utgången är hög: ungefär 5 V.

## question:buffer-cd4050

En CD4050-buffert på 5 V har ingången hållen hög av en brytare. Vilken spänning är det på utgången, med en 10 kΩ-last?

## explain:buffer-cd4050

En buffert kopierar sin ingång, men med en stark utgång. Hög in ger hög ut: ungefär 5 V.

## question:buffer-hc4050

En 74HC4050-buffert på 5 V har ingången hållen hög av en brytare och driver en 1 kΩ-last. Ungefär hur stor ström flyter i lasten?

## explain:buffer-hc4050

Hög in ger hög ut. Den här buffertens utgång beter sig som ungefär 200 Ω i serie med 5 V, så lasten för ungefär 5 V ÷ 1200 Ω, vilket är 4,2 mA.

## question:level-shifter-high-side

En nivåomvandlare förbinder en 3,3 V-sida och en 5 V-sida. När inget är nedtryckt, vilken spänning är det på 5 V-sidans HV1-ben?

## explain:level-shifter-high-side

Varje kanal har en pull-up på båda sidor. Utan en signal som drar den låg ligger HV1 på högsidans 5 V.
