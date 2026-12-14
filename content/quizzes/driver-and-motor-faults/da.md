## title

Drivere og motorer, der er gået galt

## summary

Hvert kredsløb burde virke, men én ting er galt. Find den.

## question:kicker-flyback

En transistor skulle affyre denne 5 V-solenoide, når den tænder, men kredsløbet kortsluttes. Hvad er der galt?

## hint:kicker-flyback

Se på dioden over solenoiden. Hvilken vej skal dens streg vende?

## explain:kicker-flyback

Dioden vender forkert. Dens streg skal vende mod +, så den kun leder, når spolen slår tilbage. Vendt om forbinder den + med transistoren og kortslutter forsyningen.

## question:sn754410-enable

Denne SN754410 skulle få motoren til at dreje, men motoren står stille. Kontakten er tændt. Hvad er der galt?

## hint:sn754410-enable

En bro skal have sit enable-ben holdt højt, før den driver motoren.

## explain:sn754410-enable

Ben 1, enable-benet, er ikke forbundet til +. Når enable er lav, forbliver chippens udgange slukket, uanset hvad indgangene siger.

## question:tb6612-standby

Denne TB6612FNG skulle få motoren til at dreje, men motoren står stille. Hvad er der galt?

## hint:tb6612-standby

TB6612FNG har et ben, der tænder eller slukker hele chippen.

## explain:tb6612-standby

STBY, standby-benet, er ikke forbundet til +. Chippen forbliver i dvale, indtil STBY går høj, så motoren får ingenting.

## question:l298n-ground

Dette L298N-modul skulle få motoren til at dreje, men der sker ingenting. Hvad er der galt?

## hint:l298n-ground

Et drivermodul skal have en vej tilbage til forsyningens −-side.

## explain:l298n-ground

Modulets GND-ben er ikke forbundet til −-skinnen. Uden jord kan der ikke løbe strøm gennem modulet, så motoren drejer ikke.

## question:uln2803-ground

En ULN2803 skulle tænde LED'en og trække solenoiden ind, men begge forbliver slukket. Hvad er der galt?

## hint:uln2803-ground

Chippen trækker sine udgange lavt. Hvor løber den strøm hen?

## explain:uln2803-ground

Ben 9, chippens jord, er ikke forbundet til −. Hver udgangskontakt ender ved det ben, så intet kan synke strøm.

## question:uln2003-led-backwards

Et ULN2003-array skulle tænde denne røde LED, men LED'en forbliver mørk. Hvad er der galt?

## hint:uln2003-led-backwards

Se på LED'ens ben. Hvilken vej løber strømmen igennem den?

## explain:uln2003-led-backwards

LED'en vender forkert. Dens lange ben (anoden) skal vende mod +-siden og dens korte ben mod chippens udgang.
