## title

En rugemaskine på 37 °C

## summary

Æg skal holdes på 37 °C for at klække. En termostat holder et lille varmelegeme præcis der.

## overview

En høne ligger på sine æg for at holde dem på omkring 37 °C. En **rugemaskine** gør det samme med et varmelegeme og en termostat.

Varmelegemet er lille: kun 100 W. Alene ville det varme kassen op til 60 °C, alt for varmt. Termostaten slukker det lige over 37 °C og tænder det igen lige under.

Termostatens koblingsforskel er også lille, 1 °C, så æggene holder sig inden for en grad af 37 °C.

## components

- **Elnet**: 230 V vekselspænding.
- **Termostat**: indstillet til 37 °C, med en koblingsforskel på 1 °C.
- **Varmelegeme**: 100 W. Det varmes hurtigt op, og så holder termostaten det.

## circuit

Tryk på **Kør** og vælg varmelegemet. Det varmes op til 37 °C og holder sig så tæt på.

Vælg termostaten og se dens kontakter åbne og slutte. Hver gang de åbner, køler varmelegemet lidt af. Hver gang de slutter, varmes det op igen.

Gør termostatens **Koblingsforskel** større. Temperaturen svinger mere, men den klikker sjældnere.

## maths

Termostaten holder varmelegemet mellem:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Varmelegemet er på {{ heater.power : W }}. Det er kun tændt en del af hver cyklus, så middeleffekten er lavere.

## deeper:duty-cycle

Den del af tiden, varmelegemet er tændt, kaldes driftscyklus. Omkring 37 °C varmes det mod 60 °C, men køler mod 20 °C, så det er tændt omkring 17 dele ud af 40: cirka 40 % af tiden. Middeleffekten er så omkring 40 W. Bedre rugemaskiner bruger en proportionalregulator, der justerer effekten jævnt i stedet for at klikke til og fra.
