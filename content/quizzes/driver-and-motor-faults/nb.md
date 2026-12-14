## title

Drivere og motorer som har gått galt

## summary

Hver krets burde fungere, men én ting er feil. Finn den.

## question:kicker-flyback

En transistor skulle fyre av denne 5 V-solenoiden når den slår seg på, men kretsen kortslutter. Hva er galt?

## hint:kicker-flyback

Se på dioden over solenoiden. Hvilken vei skal stripen vende?

## explain:kicker-flyback

Dioden vender feil vei. Stripen må vende mot +, slik at den bare leder når spolen slår tilbake. Snudd kobler den + til transistoren og kortslutter forsyningen.

## question:sn754410-enable

Denne SN754410 skulle få motoren til å snurre, men motoren står stille. Bryteren er på. Hva er galt?

## hint:sn754410-enable

En bro trenger at enable-pinnen holdes høy før den driver motoren.

## explain:sn754410-enable

Pinne 1, enable-pinnen, er ikke koblet til +. Når enable er lav, forblir brikkens utganger av, uansett hva inngangene sier.

## question:tb6612-standby

Denne TB6612FNG skulle få motoren til å snurre, men motoren står stille. Hva er galt?

## hint:tb6612-standby

TB6612FNG har en pinne som slår hele brikken av eller på.

## explain:tb6612-standby

STBY, standby-pinnen, er ikke koblet til +. Brikken forblir i dvale til STBY går høy, så motoren får ingenting.

## question:l298n-ground

Denne L298N-modulen skulle få motoren til å snurre, men ingenting skjer. Hva er galt?

## hint:l298n-ground

En drivermodul trenger en vei tilbake til −-siden av forsyningen.

## explain:l298n-ground

Modulens GND-pinne er ikke koblet til −-skinnen. Uten jord kan ingen strøm gå gjennom modulen, så motoren snurrer ikke.

## question:uln2803-ground

En ULN2803 skulle tenne LED-en og trekke inn solenoiden, men begge forblir av. Hva er galt?

## hint:uln2803-ground

Brikken trekker utgangene lavt. Hvor går den strømmen?

## explain:uln2803-ground

Pinne 9, brikkens jord, er ikke koblet til −. Hver utgangsbryter ender ved den pinnen, så ingenting kan ta imot strøm.

## question:uln2003-led-backwards

En ULN2003-matrise skulle tenne denne røde LED-en, men LED-en forblir mørk. Hva er galt?

## hint:uln2003-led-backwards

Se på LED-ens ben. Hvilken vei går strømmen gjennom den?

## explain:uln2003-led-backwards

LED-en vender feil vei. Det lange benet (anoden) må vende mot +-siden og det korte benet mot brikkens utgang.
