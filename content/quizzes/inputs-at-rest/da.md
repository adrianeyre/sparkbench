## title

Hvad læser hver indgang i hvile?

## summary

Tastaturer og indgangsmoduler trækker en ledning den ene vej, når de trykkes. Sig, hvad hver læser i hvile.

## question:keypad-1x4-rest

Et 1×4-tastatur har sin COM-ledning på −. Tast 1 har en 10 kΩ pull-up til en 5 V-forsyning. Ingen tast er trykket ned. Hvad er spændingen ved K1?

## explain:keypad-1x4-rest

Når ingen tast er trykket ned, forbinder intet K1 med −. Pull-up'en holder den på 5 V. En nedtrykket tast ville trække den til 0 V.

## question:keypad-4x4-rest

Et 4×4-tastatur har række 1 trukket op til 5 V af en 10 kΩ modstand. Kolonne 1 er på −. Ingen tast er trykket ned. Hvad er spændingen ved R1?

## explain:keypad-4x4-rest

Hver tast er en kontakt mellem en række og en kolonne. Når ingen er trykket ned, er række 1 ikke forbundet med kolonne 1. Pull-up'en holder R1 på 5 V.

## question:keypad-3x4-rest

Et 3×4-tastatur har række 2 trukket op til 5 V af en 10 kΩ modstand. Kolonne 3 er på −. Ingen tast er trykket ned. Hvad er spændingen ved R2?

## explain:keypad-3x4-rest

En tast forbinder sin række med sin kolonne, kun mens den er trykket ned. I hvile holder pull-up'en R2 på 5 V. Et tryk på 6-tasten ville trække den til 0 V.

## question:nav-rest

En 5-vejs kontakt har COM på −. Dens UP-ben har en 10 kΩ pull-up til 5 V. Ingen skubber til den. Hvad er spændingen ved UP?

## explain:nav-rest

At skubbe UP forbinder dens ben med COM, som er på 0 V. Ingen skubber, så pull-up'en holder benet på 5 V.

## question:joystick-centre

Et joystickmodul er på en 5 V-forsyning, med stikken i midten. Hvad er spændingen ved VRx?

## explain:joystick-centre

Hver akse er et potentiometer med stikken på sin slæbekontakt. I midten er slæbekontakten halvvejs, så VRx er halvdelen af 5 V: 2,5 V.

## question:ad-keypad-rest

Et AD-tastatur er på en 5 V-forsyning. Ingen knap er trykket ned. Hvad er spændingen ved OUT?

## explain:ad-keypad-rest

OUT er trukket op til forsyningen gennem 2 kΩ. Når ingen knap er trykket ned, trækker intet den ned, så OUT sidder på 5 V. Hver knap ville trække den til en lavere spænding for sig.

## question:encoder-rest

En drejeenkoder er på en 5 V-forsyning. Dens knap står stille. Hvad er spændingen på dens CLK-ben?

## explain:encoder-rest

Enkoderen har en 10 kΩ pull-up på CLK. Mens knappen står stille, trækker intet CLK ned, så den læser 5 V.
