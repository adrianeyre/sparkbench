## title

Porte Schmitt e buffer

## summary

Prevedi l’uscita di porte Schmitt, buffer e un traslatore di livello.

## question:not-ls04

Una porta NOT 74LS04 a 5 V ha l’ingresso basso e pilota un carico da 1 kΩ. Circa che corrente scorre nel carico?

## explain:not-ls04

Ingresso basso dà uscita alta. L’uscita 74LS si comporta come 100 Ω in serie con 5 V, quindi la corrente è 5 V ÷ 1100 Ω, circa 4,5 mA.

## question:schmitt-hct14

Un invertitore Schmitt 74HCT14 a 5 V ha l’ingresso basso. Che tensione c’è sulla sua uscita, con un carico da 10 kΩ?

## explain:schmitt-hct14

Un invertitore Schmitt inverte comunque il suo ingresso. Ingresso basso dà uscita alta: circa 5 V.

## question:schmitt-ls14

Un invertitore Schmitt 74LS14 a 5 V ha l’ingresso basso e pilota un carico da 1 kΩ. Circa che corrente scorre nel carico?

## explain:schmitt-ls14

Ingresso basso dà uscita alta. Con i 100 Ω dell’uscita 74LS, la corrente è circa 5 V ÷ 1100 Ω, ovvero 4,5 mA.

## question:schmitt-cd40106

Un invertitore Schmitt CD40106 a 5 V ha l’ingresso basso. Che tensione c’è sulla sua uscita, con un carico da 10 kΩ?

## explain:schmitt-cd40106

Ingresso basso dà uscita alta: circa 5 V.

## question:schmitt-nand-hc132

Una porta NAND Schmitt 74HC132 a 5 V ha entrambi gli ingressi bassi. Che tensione c’è sulla sua uscita, con un carico da 10 kΩ?

## explain:schmitt-nand-hc132

NAND è alta a meno che entrambi gli ingressi siano alti. Entrambi sono bassi, quindi l’uscita è 5 V.

## question:schmitt-nand-cd4093

Una porta NAND Schmitt CD4093 a 5 V ha un ingresso alto e uno basso. Che tensione c’è sulla sua uscita, con un carico da 10 kΩ?

## explain:schmitt-nand-cd4093

Un ingresso è basso, quindi l’uscita NAND è alta: circa 5 V.

## question:buffer-cd4050

Un buffer CD4050 a 5 V ha l’ingresso tenuto alto da un interruttore. Che tensione c’è sulla sua uscita, con un carico da 10 kΩ?

## explain:buffer-cd4050

Un buffer copia il suo ingresso, ma con un’uscita forte. Ingresso alto dà uscita alta: circa 5 V.

## question:buffer-hc4050

Un buffer 74HC4050 a 5 V ha l’ingresso tenuto alto da un interruttore e pilota un carico da 1 kΩ. Circa che corrente scorre nel carico?

## explain:buffer-hc4050

Ingresso alto dà uscita alta. L’uscita di questo buffer si comporta come circa 200 Ω in serie con 5 V, quindi il carico porta circa 5 V ÷ 1200 Ω, cioè 4,2 mA.

## question:level-shifter-high-side

Un traslatore di livello unisce un lato a 3,3 V e un lato a 5 V. Senza premere nulla, che tensione c’è sul pin HV1 del lato a 5 V?

## explain:level-shifter-high-side

Ogni canale ha un pull-up su entrambi i lati. Senza un segnale che lo tira in basso, HV1 sta ai 5 V del lato alto.
