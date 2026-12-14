## title

Hoe een koelkast warmte verplaatst

## summary

Een koelkast pompt warmte uit de kast. Zijn thermostaat laat de pomp draaien zolang het binnen te warm is.

## overview

Een koelkast maakt geen kou. Hij **verplaatst warmte**. Een pomp, de **compressor**, duwt een speciaal gas door een kringloop van buizen.

In de koelkast zet het gas uit en wordt koud, dus neemt het warmte op. Buiten, aan de achterkant, perst de compressor het samen en wordt het heet, dus geeft het de warmte af. Daarom voelt de achterkant van een koelkast warm.

Een **airco** is dezelfde machine: hij verplaatst warmte van je kamer naar buiten.

De thermostaat van een koelkast werkt andersom dan die van een kachel. Hij sluit als het **te warm** is, zodat de compressor draait, en opent als het koud genoeg is.

## components

- **Lichtnet**: 230 V wisselspanning.
- **Thermostaat**: zijn **Werking** is **Koel houden**, ingesteld op 4 °C. Zijn **Temperatuur** is de lucht in de koelkast.
- **Lamp**: brandt zolang de compressor zou draaien.

## circuit

Druk op **Start**. De koelkast is nog op kamertemperatuur, dus de thermostaat is dicht en de lamp brandt: de compressor draait.

Selecteer de thermostaat en schuif zijn **Temperatuur** omlaag naar 2 °C. De contacten gaan open en de lamp gaat uit: de compressor stopt. Schuif hem omhoog naar 6 °C en hij start weer.

## maths

De thermostaat start de compressor bij:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

en stopt hem bij:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Een koelkast is een warmtepomp. Warmte verplaatsen kost minder energie dan warmte maken: een goede warmtepomp verplaatst 3 of 4 joule warmte voor elke joule stroom. Andersom kan dezelfde machine een huis verwarmen door warmte uit de koude lucht of de grond buiten te halen. Die verhouding heet de COP, de prestatiecoëfficiënt.
