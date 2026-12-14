## title

Hoe een thermostaat werkt

## summary

Een thermostaat zet een kachel uit als het warm genoeg is, en weer aan als het afkoelt.

## overview

Een kachel alleen wordt steeds heter. Een **thermostaat** voorkomt dat. Het is een schakelaar die de temperatuur voelt.

Erin zit een **bimetaalstrip**: twee metalen die op elkaar geplakt zijn. Het ene metaal zet meer uit dan het andere als het warm wordt, dus de strip buigt. Als hij ver genoeg buigt, trekt hij de contacten uit elkaar en gaat de kachel uit. Als hij afkoelt, wordt hij weer recht en sluiten de contacten weer.

Zo klikt de kachel aan en uit, en blijft de temperatuur dicht bij de **ingestelde temperatuur**.

## components

- **Lichtnet**: 230 V wisselspanning, met een bruine fase en een blauwe nul.
- **Thermostaat**: ingesteld op 60 °C. Hij zit op het element, dus hij voelt de temperatuur ervan.
- **Verwarmingselement**: 1000 W. Alleen zou het 100 °C halen.

## circuit

Druk op **Start** en selecteer het verwarmingselement. Kijk hoe de temperatuur stijgt.

Rond 60 °C klikt de thermostaat open en koelt het element een beetje af. Dan klikt hij dicht en warmt het element weer op. Selecteer de thermostaat om zijn contacten te zien.

Zet de **Ingestelde temperatuur** op 40 °C. Nu blijft het element rond 40 °C.

## maths

Het element warmt eerst snel op, daarna langzamer. Als het aan bleef, zou het {{ heater.maxTemperature : °C }} halen. Na een tijd t is het:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ is zijn **opwarmtijd**, {{ heater.warmUpTime : s }}. De thermostaat gaat open bij de ingestelde temperatuur plus de helft van het schakelverschil, en dicht bij die temperatuur min de helft:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Het verschil tussen de twee schakelpunten heet het **schakelverschil**, of hysterese. Zonder zouden de contacten precies op de ingestelde waarde vele keren per seconde klapperen en verslijten. Een groter verschil geeft minder klikken maar een grotere schommeling in temperatuur. Kamerthermostaten gebruiken ongeveer 0,5 °C; die van een oven misschien 10 °C.
