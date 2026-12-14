## title

Hur ett kylskåp flyttar värme

## summary

Ett kylskåp pumpar ut värme ur skåpet. Dess termostat låter pumpen gå så länge det är för varmt inuti.

## overview

Ett kylskåp gör inte kyla. Det **flyttar värme**. En pump, **kompressorn**, trycker en särskild gas runt i en slinga av rör.

Inne i kylskåpet expanderar gasen och blir kall, så den tar upp värme. Utanför, på baksidan, trycker kompressorn ihop den och den blir varm, så den avger värmen. Därför känns ett kylskåps baksida varm.

En **luftkonditionering** är samma maskin: den flyttar värme från ditt rum ut.

Ett kylskåps termostat fungerar tvärtom mot ett elements. Den sluter när det är **för varmt**, så att kompressorn går, och öppnar när det är kallt nog.

## components

- **Elnät**: 230 V växelspänning.
- **Termostat**: dess **Funktion** är **Håll kallt**, inställd på 4 °C. Dess **Temperatur** är luften i kylskåpet.
- **Lampa**: lyser medan kompressorn skulle gå.

## circuit

Tryck på **Kör**. Kylskåpet har fortfarande rumstemperatur, så termostaten är sluten och lampan lyser: kompressorn går.

Markera termostaten och dra ner dess **Temperatur** till 2 °C. Kontakterna öppnar och lampan slocknar: kompressorn stannar. Dra upp den till 6 °C så startar den igen.

## maths

Termostaten startar kompressorn vid:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

och stoppar den vid:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Ett kylskåp är en värmepump. Att flytta värme kostar mindre energi än att skapa den: en bra värmepump flyttar 3 eller 4 joule värme för varje joule el. Åt andra hållet kan samma maskin värma ett hus genom att ta värme från den kalla luften eller marken utanför. Det förhållandet kallas COP, värmefaktor.
