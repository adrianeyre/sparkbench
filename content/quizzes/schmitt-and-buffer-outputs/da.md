## title

Schmitt-porte og buffere

## summary

Forudsig udgangen fra Schmitt-porte, buffere og en niveauskifter.

## question:not-ls04

En 74LS04 NOT-port på 5 V har sin indgang lav og driver en 1 kΩ-belastning. Omtrent hvilken strøm løber der i belastningen?

## explain:not-ls04

Lav ind giver høj ud. 74LS-udgangen opfører sig som 100 Ω i serie med 5 V, så strømmen er 5 V ÷ 1100 Ω, omkring 4,5 mA.

## question:schmitt-hct14

En 74HCT14 Schmitt-inverter på 5 V har sin indgang lav. Hvilken spænding er der på dens udgang, med en 10 kΩ-belastning?

## explain:schmitt-hct14

En Schmitt-inverter vender stadig sin indgang. Lav ind giver høj ud: omkring 5 V.

## question:schmitt-ls14

En 74LS14 Schmitt-inverter på 5 V har sin indgang lav og driver en 1 kΩ-belastning. Omtrent hvilken strøm løber der i belastningen?

## explain:schmitt-ls14

Lav ind giver høj ud. Med 74LS-udgangens 100 Ω er strømmen omkring 5 V ÷ 1100 Ω, eller 4,5 mA.

## question:schmitt-cd40106

En CD40106 Schmitt-inverter på 5 V har sin indgang lav. Hvilken spænding er der på dens udgang, med en 10 kΩ-belastning?

## explain:schmitt-cd40106

Lav ind giver høj ud: omkring 5 V.

## question:schmitt-nand-hc132

En 74HC132 Schmitt NAND-port på 5 V har begge indgange lave. Hvilken spænding er der på dens udgang, med en 10 kΩ-belastning?

## explain:schmitt-nand-hc132

NAND er høj, medmindre begge indgange er høje. Begge er lave, så udgangen er 5 V.

## question:schmitt-nand-cd4093

En CD4093 Schmitt NAND-port på 5 V har én indgang høj og én lav. Hvilken spænding er der på dens udgang, med en 10 kΩ-belastning?

## explain:schmitt-nand-cd4093

Én indgang er lav, så NAND-udgangen er høj: omkring 5 V.

## question:buffer-cd4050

En CD4050-buffer på 5 V har sin indgang holdt høj af en kontakt. Hvilken spænding er der på dens udgang, med en 10 kΩ-belastning?

## explain:buffer-cd4050

En buffer kopierer sin indgang, men med en stærk udgang. Høj ind giver høj ud: omkring 5 V.

## question:buffer-hc4050

En 74HC4050-buffer på 5 V har sin indgang holdt høj af en kontakt og driver en 1 kΩ-belastning. Omtrent hvilken strøm løber der i belastningen?

## explain:buffer-hc4050

Høj ind giver høj ud. Denne buffers udgang opfører sig som omkring 200 Ω i serie med 5 V, så belastningen fører omkring 5 V ÷ 1200 Ω, som er 4,2 mA.

## question:level-shifter-high-side

En niveauskifter forbinder en 3,3 V-side og en 5 V-side. Når intet er trykket, hvilken spænding er der på 5 V-sidens HV1-ben?

## explain:level-shifter-high-side

Hver kanal har en pull-up på begge sider. Uden noget signal, der trækker den lavt, ligger HV1 på højsidens 5 V.
