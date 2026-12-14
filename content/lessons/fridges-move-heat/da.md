## title

Sådan flytter et køleskab varme

## summary

Et køleskab pumper varme ud af skabet. Dets termostat lader pumpen køre, så længe det er for varmt indeni.

## overview

Et køleskab laver ikke kulde. Det **flytter varme**. En pumpe, **kompressoren**, skubber en særlig gas rundt i en sløjfe af rør.

Inde i køleskabet udvider gassen sig og bliver kold, så den optager varme. Udenfor, bagpå, presser kompressoren den sammen, og den bliver varm, så den afgiver varmen. Derfor føles et køleskabs bagside varm.

Et **klimaanlæg** er den samme maskine: det flytter varme fra dit værelse og udenfor.

Et køleskabs termostat virker omvendt af et varmeapparats. Den slutter, når det er **for varmt**, så kompressoren kører, og åbner, når det er koldt nok.

## components

- **Elnet**: 230 V vekselspænding.
- **Termostat**: dens **Funktion** er **Hold kølig**, indstillet til 4 °C. Dens **Temperatur** er luften i køleskabet.
- **Lampe**: lyser, mens kompressoren ville køre.

## circuit

Tryk på **Kør**. Køleskabet har stadig stuetemperatur, så termostaten er sluttet, og lampen lyser: kompressoren kører.

Vælg termostaten og træk dens **Temperatur** ned til 2 °C. Kontakterne åbner, og lampen slukker: kompressoren stopper. Træk den op til 6 °C, så starter den igen.

## maths

Termostaten starter kompressoren ved:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

og stopper den ved:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Et køleskab er en varmepumpe. Det koster mindre energi at flytte varme end at lave den: en god varmepumpe flytter 3 eller 4 joule varme for hver joule strøm. Den anden vej rundt kan samme maskine varme et hus op ved at hente varme fra den kolde luft eller jorden udenfor. Det forhold kaldes COP, effektfaktor.
