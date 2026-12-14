## title

En äggkläckare på 37 °C

## summary

Ägg måste hålla 37 °C för att kläckas. En termostat håller ett litet värmeelement precis där.

## overview

En höna ruvar på sina ägg för att hålla dem på ungefär 37 °C. En **äggkläckare** gör samma sak med ett värmeelement och en termostat.

Elementet är litet: bara 100 W. Ensamt skulle det värma lådan till 60 °C, alldeles för varmt. Termostaten slår av det strax över 37 °C och på igen strax under.

Termostatens kopplingsdifferens är också liten, 1 °C, så äggen håller sig inom en grad från 37 °C.

## components

- **Elnät**: 230 V växelspänning.
- **Termostat**: inställd på 37 °C, med en kopplingsdifferens på 1 °C.
- **Värmeelement**: 100 W. Det värms snabbt, och sedan håller termostaten det.

## circuit

Tryck på **Kör** och markera värmeelementet. Det värms till 37 °C och håller sig sedan nära.

Markera termostaten och se dess kontakter öppna och sluta. Varje gång de öppnar svalnar elementet lite. Varje gång de sluter värms det igen.

Gör termostatens **Kopplingsdifferens** större. Temperaturen svänger mer, men den klickar mer sällan.

## maths

Termostaten håller elementet mellan:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Elementet är på {{ heater.power : W }}. Det är på bara en del av varje cykel, så medeleffekten är lägre.

## deeper:duty-cycle

Den del av tiden elementet är på kallas arbetscykel. Runt 37 °C värms det mot 60 °C men svalnar mot 20 °C, så det är på ungefär 17 delar av 40: omkring 40 % av tiden. Medeleffekten är då ungefär 40 W. Bättre äggkläckare använder en proportionell regulator som ändrar effekten mjukt i stället för att klicka av och på.
