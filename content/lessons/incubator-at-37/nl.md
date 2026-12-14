## title

Een broedmachine op 37 °C

## summary

Eieren moeten op 37 °C blijven om uit te komen. Een thermostaat houdt een klein verwarmingselement precies daar.

## overview

Een kip zit op haar eieren om ze op ongeveer 37 °C te houden. Een **broedmachine** doet hetzelfde met een verwarmingselement en een thermostaat.

Het element is klein: maar 100 W. Alleen zou het de bak tot 60 °C verwarmen, veel te heet. De thermostaat zet het net boven 37 °C uit en net eronder weer aan.

Het schakelverschil van de thermostaat is ook klein, 1 °C, dus de eieren blijven binnen een graad van 37 °C.

## components

- **Lichtnet**: 230 V wisselspanning.
- **Thermostaat**: ingesteld op 37 °C, met een schakelverschil van 1 °C.
- **Verwarmingselement**: 100 W. Het warmt snel op, en dan houdt de thermostaat het vast.

## circuit

Druk op **Start** en selecteer het verwarmingselement. Het warmt op tot 37 °C en blijft daar dan dichtbij.

Selecteer de thermostaat en kijk hoe zijn contacten open en dicht gaan. Elke keer dat ze opengaan, koelt het element een beetje af. Elke keer dat ze sluiten, warmt het weer op.

Maak het **Schakelverschil** van de thermostaat groter. De temperatuur schommelt meer, maar hij klikt minder vaak.

## maths

De thermostaat houdt het element tussen:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Het element is {{ heater.power : W }}. Het staat maar een deel van elke cyclus aan, dus het gemiddelde vermogen is lager.

## deeper:duty-cycle

Het deel van de tijd dat het element aan staat, heet de duty cycle. Rond 37 °C warmt het op richting 60 °C maar koelt het af richting 20 °C, dus het staat ongeveer 17 van de 40 delen aan: zo’n 40 % van de tijd. Het gemiddelde vermogen is dan ongeveer 40 W. Betere broedmachines gebruiken een proportionele regelaar die het vermogen vloeiend instelt in plaats van aan en uit te klikken.
