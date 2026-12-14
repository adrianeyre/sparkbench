## title

Brödrosten som skjuter upp

## summary

En brytare stänger av brödrosten en gång, när brödet är klart, och förblir av.

## overview

En brödrost håller inte ditt bröd varmt. Den värmer det en gång, slutar och skjuter upp det.

Så dess strömbrytare är en **brytare**, inte en vanlig termostat. Den öppnar en gång när det är varmt nog, och förblir öppen. Den sluter inte igen när brödrosten svalnar. För nästa skiva trycker du ner spaken igen.

Vattenkokare fungerar likadant. Ånga träffar en bimetallskiva, som slår om och stänger av kokaren.

## components

- **Elnät**: 230 V växelspänning.
- **Termostat**: dess **Funktion** är **Bryt en gång**, vid 150 °C.
- **Värmeelement**: 1000 W. Ensamt skulle det nå 250 °C.

## circuit

Tryck på **Kör** och markera värmeelementet. Det värms snabbt.

Vid 150 °C öppnar brytaren. Elementet börjar svalna, och brytaren förblir öppen även när det är kallt igen. Markera termostaten för att se dess kontakter.

Tryck på **Kör** igen för nästa skiva.

## maths

Om det fick vara på skulle elementet nå {{ heater.maxTemperature : °C }}. Det bryter vid {{ thermostat.setTemperature : °C }}. Tiden det tar är:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Med en uppvärmningstid τ på {{ heater.warmUpTime : s }} blir det ungefär {{ heater.warmUpTime * 0.83 : s }}. Höj den inställda temperaturen för mörkare rostat bröd.

## deeper:real-toasters

Många riktiga brödrostar använder en timer, inte en termostat. En liten kondensator laddas genom ett motstånd; när den når en viss spänning släpper en elektromagnet spaken och brödet skjuts upp. Rostningsratten ändrar motståndet, och därmed tiden. Gamla brödrostar använde en bimetallremsa med ett eget litet värmeelement.
