<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Hinderundvikare

## summary

Koppla robotens ultraljudssensor till kortet, så att Programmet kan stoppa roboten innan den kör in i en vägg.

## complete

Din robot stannade framför väggen utan att röra den. Programmet skickar en ljudpuls från sensorn ungefär femtio gånger i sekunden. När ekot säger att något är närmare än 20 cm stannar roboten och svänger bort.

## step:add-echo-resistor

Sensorns **Echo**-kabel måste nå kortets stift 11 genom ett **motstånd**. Motståndet skyddar stiftet om något går fel. Sätt motståndet där den genomskinliga ledtråden visar.

## step:stop-in-time

Öppna **Arena** och tryck på **Kör**. Roboten kör mot väggen. Den ska stanna på målzonen, ungefär 20 cm från väggen, och aldrig röra den. Sedan svänger den bort.

## tip:stop-in-time

Välj **Arena** ovanför Arbetsbänken och tryck sedan på **Kör**. Om du kör på Arbetsbänken står roboten på ett stöd, så den kan inte köra iväg. Om det händer, tryck på **Återställ** och kör igen på Arenan.

## hint:needs-resistor

Hämta ett motstånd i lådan med delar.

## hint:echo-not-joined

Motståndet måste koppla sensorns Echo-kabel till kortets stift 11. Sätt det där den genomskinliga ledtråden visar.

## hint:missed-stop-zone

Roboten stannade inte på målzonen. Kolla att körningen är på Arenan.

## hint:hit-the-wall

Roboten rörde väggen. Utan eko kan Programmet inte veta hur långt bort väggen är. Kolla att motståndet kopplar Echo-kabeln till stift 11.

## deeper:speed-of-sound

Ljud färdas ungefär 343 meter i sekunden, eller 0.0343 cm på en mikrosekund. Pulsen går till väggen och tillbaka, så avståndet är ekotiden × 0.0343 ÷ 2. Det är samma sak som ekotiden ÷ 58, och det är så Programmet räknar.
