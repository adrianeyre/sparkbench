## title

En rugemaskin på 37 °C

## summary

Egg må holdes på 37 °C for å klekkes. En termostat holder et lite varmeelement akkurat der.

## overview

En høne ruger på eggene sine for å holde dem på omtrent 37 °C. En **rugemaskin** gjør det samme med et varmeelement og en termostat.

Elementet er lite: bare 100 W. Alene ville det varme kassen opp til 60 °C, altfor varmt. Termostaten slår det av like over 37 °C og på igjen like under.

Termostatens koblingsdifferanse er også liten, 1 °C, så eggene holder seg innenfor én grad av 37 °C.

## components

- **Strømnett**: 230 V vekselspenning.
- **Termostat**: innstilt på 37 °C, med en koblingsdifferanse på 1 °C.
- **Varmeelement**: 100 W. Det varmes raskt opp, og så holder termostaten det.

## circuit

Trykk på **Kjør** og velg varmeelementet. Det varmes opp til 37 °C og holder seg så nær.

Velg termostaten og se kontaktene åpne og slutte. Hver gang de åpner, kjøles elementet litt ned. Hver gang de slutter, varmes det opp igjen.

Gjør termostatens **Koblingsdifferanse** større. Temperaturen svinger mer, men den klikker sjeldnere.

## maths

Termostaten holder elementet mellom:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Elementet er på {{ heater.power : W }}. Det står på bare en del av hver syklus, så gjennomsnittseffekten er lavere.

## deeper:duty-cycle

Den delen av tiden elementet står på, kalles driftssyklus. Rundt 37 °C varmes det mot 60 °C, men kjøles mot 20 °C, så det står på omtrent 17 deler av 40: rundt 40 % av tiden. Gjennomsnittseffekten er da omtrent 40 W. Bedre rugemaskiner bruker en proporsjonal regulator som justerer effekten jevnt i stedet for å klikke av og på.
