## title

Schmitt-porter og buffere

## summary

Forutsi utgangen fra Schmitt-porter, buffere og en nivåomformer.

## question:not-ls04

En 74LS04 IKKE-port på 5 V har inngangen lav og driver en 1 kΩ-last. Omtrent hvor mye strøm går i lasten?

## explain:not-ls04

Lav inn gir høy ut. 74LS-utgangen oppfører seg som 100 Ω i serie med 5 V, så strømmen er 5 V ÷ 1100 Ω, omtrent 4,5 mA.

## question:schmitt-hct14

En 74HCT14 Schmitt-inverter på 5 V har inngangen lav. Hvilken spenning er det på utgangen, med en 10 kΩ-last?

## explain:schmitt-hct14

En Schmitt-inverter snur fortsatt inngangen. Lav inn gir høy ut: omtrent 5 V.

## question:schmitt-ls14

En 74LS14 Schmitt-inverter på 5 V har inngangen lav og driver en 1 kΩ-last. Omtrent hvor mye strøm går i lasten?

## explain:schmitt-ls14

Lav inn gir høy ut. Med de 100 Ω på 74LS-utgangen er strømmen omtrent 5 V ÷ 1100 Ω, eller 4,5 mA.

## question:schmitt-cd40106

En CD40106 Schmitt-inverter på 5 V har inngangen lav. Hvilken spenning er det på utgangen, med en 10 kΩ-last?

## explain:schmitt-cd40106

Lav inn gir høy ut: omtrent 5 V.

## question:schmitt-nand-hc132

En 74HC132 Schmitt NOG-port på 5 V har begge inngangene lave. Hvilken spenning er det på utgangen, med en 10 kΩ-last?

## explain:schmitt-nand-hc132

NOG er høy med mindre begge inngangene er høye. Begge er lave, så utgangen er 5 V.

## question:schmitt-nand-cd4093

En CD4093 Schmitt NOG-port på 5 V har én inngang høy og én lav. Hvilken spenning er det på utgangen, med en 10 kΩ-last?

## explain:schmitt-nand-cd4093

Én inngang er lav, så NOG-utgangen er høy: omtrent 5 V.

## question:buffer-cd4050

En CD4050-buffer på 5 V har inngangen holdt høy av en bryter. Hvilken spenning er det på utgangen, med en 10 kΩ-last?

## explain:buffer-cd4050

En buffer kopierer inngangen, men med en sterk utgang. Høy inn gir høy ut: omtrent 5 V.

## question:buffer-hc4050

En 74HC4050-buffer på 5 V har inngangen holdt høy av en bryter og driver en 1 kΩ-last. Omtrent hvor mye strøm går i lasten?

## explain:buffer-hc4050

Høy inn gir høy ut. Utgangen på denne bufferen oppfører seg som omtrent 200 Ω i serie med 5 V, så lasten fører omtrent 5 V ÷ 1200 Ω, som er 4,2 mA.

## question:level-shifter-high-side

En nivåomformer kobler en 3,3 V-side og en 5 V-side. Når ingenting er trykket, hvilken spenning er det på pinne HV1 på 5 V-siden?

## explain:level-shifter-high-side

Hver kanal har en pull-up på begge sider. Uten et signal som trekker den lavt, ligger HV1 på 5 V på høysiden.
