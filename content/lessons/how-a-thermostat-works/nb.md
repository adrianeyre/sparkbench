## title

Slik virker en termostat

## summary

En termostat slår av en ovn når det er varmt nok, og på igjen når det kjøles ned.

## overview

En ovn alene blir bare varmere og varmere. En **termostat** hindrer det. Den er en bryter som kjenner temperaturen.

Inni sitter en **bimetallstrimmel**: to metaller limt sammen. Det ene metallet utvider seg mer enn det andre når det blir varmt, så strimmelen bøyer seg. Når den bøyer seg nok, drar den kontaktene fra hverandre, og ovnen slår seg av. Når den kjøles ned, retter den seg ut, og kontaktene slutter igjen.

Slik klikker ovnen av og på, og temperaturen holder seg nær den **innstilte temperaturen**.

## components

- **Strømnett**: 230 V vekselspenning, med brun fase og blå nøytral.
- **Termostat**: innstilt på 60 °C. Den sitter på elementet, så den kjenner temperaturen dets.
- **Varmeelement**: 1000 W. Alene ville det nå 100 °C.

## circuit

Trykk på **Kjør** og velg varmeelementet. Se temperaturen stige.

Rundt 60 °C klikker termostaten opp, og elementet kjøles litt ned. Så slutter den, og elementet varmes opp igjen. Velg termostaten for å se kontaktene.

Endre **Innstilt temperatur** til 40 °C. Nå holder elementet seg rundt 40 °C.

## maths

Elementet varmes raskt opp først, så saktere. Hvis det fikk stå på, ville det nå {{ heater.maxTemperature : °C }}. Etter en tid t har det:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ er **oppvarmingstiden** dets, {{ heater.warmUpTime : s }}. Termostaten åpner ved innstilt temperatur pluss halve koblingsdifferansen, og slutter ved den minus halve:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Forskjellen mellom de to koblingspunktene kalles **koblingsdifferanse**, eller hysterese. Uten den ville kontaktene klapre mange ganger i sekundet akkurat ved innstilt temperatur og slites ut. En større differanse gir færre klikk, men større svingninger i temperaturen. Romtermostater bruker omtrent 0,5 °C; en stekeovn kanskje 10 °C.
