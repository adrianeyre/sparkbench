## title

Ensret og udjævn

## summary

En funktionsgenerator svinger begge veje. En brolikretter og en kondensator gør det til en jævn spænding.

## complete

Broen fik generatorens sving til at løbe én vej, og kondensatoren fyldte hullerne mellem pukklerne ud. Kun en lille rippel er tilbage, så LED'en lyser jævnt.

## step:add-bridge

Forsyningen er en **funktionsgenerator**. Dens spænding svinger + og − 50 gange i sekundet. Tilføj en **brolikretter**. Dens to **~**-ben går til den røde og den sorte ledning. Dens **+**-ben går til modstanden.

## step:add-led

Tilføj **LED'en** fra modstanden til brolikretterens **−**-ben, langt ben ved modstanden. Tryk på **Kør**. Den lyser, men den flimrer lidt, 100 gange i sekundet.

## step:add-capacitor

Tilføj en **elektrolytkondensator** over brolikretterens **+**- og **−**-ben. Dens lange ben, markeret **+**, går til brolikretterens **+**-ben. Sæt dens **Kapacitans** til 470 µF. Tryk på **Kør**. Spændingen holder sig nu oppe mellem pukklerne.

## hint:needs-generator

Forsyningen skal være en funktionsgenerator. Lad den være, som den er.

## hint:needs-bridge

Træk en brolikretter fra skuffen **Dele** ind på brættet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:ac-not-joined

De to ben, der er markeret ~, tager den svingende spænding: et til den røde ledning, et til den sorte ledning.

## hint:dc-not-to-resistor

Brolikretterens +-ben skal dele kolonne med modstanden.

## hint:led-not-in-place

LED'en går fra modstanden til brolikretterens −-ben: langt ben ved modstanden.

## hint:keep-running

Lad Kør køre et øjeblik.

## hint:led-dark

LED'en forbliver mørk. Vender den rigtigt?

## hint:needs-capacitor

Træk en elektrolytkondensator fra skuffen **Dele** ind på brættet.

## hint:capacitor-not-in-place

Kondensatoren går over brolikretterens + og − ben, med sit +-ben ved brolikretterens +-ben.

## hint:not-smooth

Spændingen falder stadig lavt mellem pukklerne. Sidder kondensatoren på plads?

## deeper:ripple

Uden kondensatoren falder brolikretterens udgang til nul 100 gange i sekundet. Kondensatoren lagrer ladning ved hver top og giver den tilbage i hullerne. En større kondensator giver mindre rippel. En brolikretter taber cirka 1,4 V, fordi to dioder leder hver gang.
