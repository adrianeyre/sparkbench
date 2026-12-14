## title

Vælg en NOT-port

## summary

Enhver NOT-chip tænder en LED, indtil du holder knappen nede.

## complete

En NOT-port vender sit indgangssignal. Med knappen oppe er indgangen lav, så udgangen er høj, og LED'en lyser. 74HCT04, 74LS04 og CD4069 gør alle dette, seks gange hver.

## step:add-chip

En **trykknap** og dens 10 kΩ-modstand er klar. Tilføj en **NOT-port**-chip over det midterste mellemrum, ved knappen. Enhver NOT-chip duer: en 74HCT04, en 74LS04 eller en CD4069.

## step:add-led

Tilføj en 330 Ω **modstand** og en rød **LED** fra chippens udgang til −-siden. Tryk på **Kør**. Knappen er oppe, så LED'en lyser. Hold knappen nede, og den slukker.

## hint:needs-gate

Træk NOT-port-chippen fra skuffen **Dele** til brættets midterste mellemrum.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Tjek, at chippen har strøm, at den sidder, hvor spøgelseshintet viser, og at LED'en vender den rigtige vej.

## deeper:six

En hex-inverter-chip rummer seks NOT-porte. Vi bruger kun den første her. De andre fem står ubrugte med uforbundne indgange.
