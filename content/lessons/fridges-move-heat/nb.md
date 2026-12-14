## title

Slik flytter et kjøleskap varme

## summary

Et kjøleskap pumper varme ut av skapet. Termostaten lar pumpen gå så lenge det er for varmt inni.

## overview

Et kjøleskap lager ikke kulde. Det **flytter varme**. En pumpe, **kompressoren**, presser en spesiell gass rundt i en sløyfe av rør.

Inne i kjøleskapet utvider gassen seg og blir kald, så den tar opp varme. Utenfor, på baksiden, presser kompressoren den sammen, og den blir varm, så den gir fra seg varmen. Derfor kjennes baksiden av et kjøleskap varm.

Et **klimaanlegg** er den samme maskinen: det flytter varme fra rommet ditt og ut.

Termostaten i et kjøleskap virker motsatt av den i en ovn. Den slutter når det er **for varmt**, så kompressoren går, og åpner når det er kaldt nok.

## components

- **Strømnett**: 230 V vekselspenning.
- **Termostat**: **Funksjon** er **Hold kald**, innstilt på 4 °C. **Temperatur** er lufta inne i kjøleskapet.
- **Lampe**: lyser mens kompressoren ville gått.

## circuit

Trykk på **Kjør**. Kjøleskapet har fortsatt romtemperatur, så termostaten er sluttet, og lampen lyser: kompressoren går.

Velg termostaten og dra **Temperatur** ned til 2 °C. Kontaktene åpner, og lampen slukner: kompressoren stopper. Dra den opp til 6 °C, så starter den igjen.

## maths

Termostaten starter kompressoren ved:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

og stopper den ved:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Et kjøleskap er en varmepumpe. Det koster mindre energi å flytte varme enn å lage den: en god varmepumpe flytter 3 eller 4 joule varme for hver joule strøm. Andre veien kan den samme maskinen varme opp et hus ved å hente varme fra den kalde lufta eller bakken utenfor. Det forholdet kalles COP, effektfaktor.
