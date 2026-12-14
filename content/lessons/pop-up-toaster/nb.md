## title

Brødristeren som spretter opp

## summary

En utkobling slår av brødristeren én gang, når brødet er ferdig, og forblir av.

## overview

En brødrister holder ikke brødet ditt varmt. Den varmer det én gang, stopper og spretter det opp.

Så bryteren dens er en **utkobling**, ikke en vanlig termostat. Den åpner én gang når det er varmt nok, og blir stående åpen. Den slutter ikke igjen når brødristeren kjøles ned. For neste skive trykker du spaken ned igjen.

Vannkokere virker på samme måte. Damp treffer en bimetallskive, som smetter over og slår av kokeren.

## components

- **Strømnett**: 230 V vekselspenning.
- **Termostat**: **Funksjon** er **Slå av én gang**, ved 150 °C.
- **Varmeelement**: 1000 W. Alene ville det nå 250 °C.

## circuit

Trykk på **Kjør** og velg varmeelementet. Det varmes raskt opp.

Ved 150 °C åpner utkoblingen. Elementet begynner å kjøles ned, og utkoblingen blir stående åpen, også når det er kaldt igjen. Velg termostaten for å se kontaktene.

Trykk på **Kjør** igjen for neste skive.

## maths

Hvis det fikk stå på, ville elementet nå {{ heater.maxTemperature : °C }}. Det kobler ut ved {{ thermostat.setTemperature : °C }}. Tiden det tar er:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Med en oppvarmingstid τ på {{ heater.warmUpTime : s }} er det omtrent {{ heater.warmUpTime * 0.83 : s }}. Hev den innstilte temperaturen for mørkere ristet brød.

## deeper:real-toasters

Mange ekte brødristere bruker et tidsur, ikke en termostat. En liten kondensator lades opp gjennom en motstand; når den når en viss spenning, slipper en elektromagnet spaken, og brødet spretter opp. Ristingsbryteren endrer motstanden, og dermed tiden. Gamle brødristere brukte en bimetallstrimmel med sitt eget lille varmeelement.
