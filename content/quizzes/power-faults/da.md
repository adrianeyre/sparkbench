## title

Strømfejl

## summary

Regulatorer og forsyninger, der giver den forkerte spænding eller slet ingen. Find fejlen.

## question:no-input

Regulatorens LED forbliver mørk. Hvilken ledning er forkert?

## hint:no-input

Er regulatorens IN-ben forbundet til +-skinnen?

## explain:no-input

Ledningen til regulatorens IN-ben fører ingen steder hen. Ingen spænding når frem til regulatoren, så der kommer intet ud af den.

## question:no-output

LED'en forbliver mørk, men forsyningen er i orden. Hvilken del er forkert?

## hint:no-output

En regulator skal have alle tre ben forbundet. Hvilket ben står alene?

## explain:no-output

OUT-benet sidder i en række for sig selv, så intet forbinder det med LED'en. Regulatoren virker, men dens spænding når aldrig frem til belastningen.

## question:output-short

LED'en forbliver mørk, og regulatoren bliver varm. Hvad er der galt?

## hint:output-short

Er der noget, der forbinder regulatorens udgang direkte med −-skinnen?

## explain:output-short

Denne ledning forbinder udgangen direkte med −-skinnen. Regulatoren er kortsluttet, og den bliver varm af at forsøge at presse strøm gennem den.

## question:cap-backwards

Den store kondensator på regulatorens indgang svulmer op og går i stykker. Hvad er der galt?

## hint:cap-backwards

En elektrolytkondensator har et langt +-ben. Hvilken vej vender den?

## explain:cap-backwards

Kondensatoren vender forkert. En elektrolytkondensator kan kun tåle omkring 1 V baglæns, så den tager skade.

## question:supply-too-low

Denne 7805 skulle give 5 V, men dens udgang er lavere, og LED'en er svag. Hvilken del er forkert?

## hint:supply-too-low

En 7805 skal have mindst 7 V på indgangen. Hvad får den?

## explain:supply-too-low

Værkbænkens forsyning er sat til 3 V. En 7805 skal bruge omkring 2 V mere end sin udgang, så den kan ikke nå 5 V ud fra det. Skru forsyningen op til 9 V eller mere.

## question:led-too-much

LED'en på batteriet blinker og dør. Hvilken del er forkert?

## hint:led-too-much

Tjek modstandens værdi.

## explain:led-too-much

Modstanden er kun 1 Ω. Så presser et 6 V batteripakke langt for meget strøm gennem LED'en, og den brænder over. Omkring 330 Ω er rigtigt.
