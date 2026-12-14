## title

Sådan virker en termostat

## summary

En termostat slukker et varmeapparat, når det er varmt nok, og tænder det igen, når det køler af.

## overview

Et varmeapparat alene bliver bare varmere og varmere. En **termostat** forhindrer det. Den er en kontakt, der mærker temperaturen.

Indeni sidder en **bimetalstrimmel**: to metaller limet sammen. Det ene metal udvider sig mere end det andet, når det bliver varmt, så strimlen bøjer. Når den bøjer nok, trækker den kontakterne fra hinanden, og varmeapparatet slukker. Når den køler af, retter den sig ud, og kontakterne slutter igen.

Sådan klikker varmeapparatet til og fra, og temperaturen holder sig tæt på den **indstillede temperatur**.

## components

- **Elnet**: 230 V vekselspænding, med en brun fase og en blå nul.
- **Termostat**: indstillet til 60 °C. Den sidder på varmelegemet, så den mærker dets temperatur.
- **Varmelegeme**: 1000 W. Alene ville det nå 100 °C.

## circuit

Tryk på **Kør** og vælg varmelegemet. Se temperaturen stige.

Omkring 60 °C klikker termostaten åben, og varmelegemet køler lidt af. Så slutter den, og varmelegemet varmes op igen. Vælg termostaten for at se dens kontakter.

Skift **Indstillet temperatur** til 40 °C. Nu holder varmelegemet sig omkring 40 °C.

## maths

Varmelegemet varmes hurtigt op først, så langsommere. Hvis det blev ved med at være tændt, ville det nå {{ heater.maxTemperature : °C }}. Efter en tid t har det:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ er dets **opvarmningstid**, {{ heater.warmUpTime : s }}. Termostaten åbner ved den indstillede temperatur plus halvdelen af koblingsforskellen, og slutter ved den minus halvdelen:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Forskellen mellem de to koblingspunkter kaldes **koblingsforskellen**, eller hysterese. Uden den ville kontakterne klapre mange gange i sekundet lige ved den indstillede temperatur og blive slidt op. En større forskel giver færre klik, men et større udsving i temperaturen. Rumtermostater bruger omkring 0,5 °C; en ovns termostat måske 10 °C.
