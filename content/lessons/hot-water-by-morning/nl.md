## title

's Ochtends warm water

## summary

Een tijdschakelaar zet de boiler 's nachts aan, zodat het water heet is als je wakker wordt.

## overview

Veel huizen verwarmen hun water in een vat met een **dompelaar**: een groot verwarmingselement dat in het water zit.

Stroom kan 's nachts goedkoper zijn. Dus zet een **tijdschakelaar** de boiler laat in de nacht aan, en voor de ochtend weer uit. Het vat houdt het water heet tot je het nodig hebt.

Een tijdschakelaar is een klok met contacten. Hij sluit ze op zijn **aan-tijd** en opent ze op zijn **uit-tijd**, elke dag.

## components

- **Lichtnet**: 230 V wisselspanning.
- **Tijdschakelaar**: aan na 5 seconden, uit na 25 seconden.
- **Verwarmingselement**: 3000 W, zoals een dompelaar. Het verwarmt het water tot 80 °C.

## circuit

Druk op **Start**. De klok van de simulatie begint om middernacht. Hier staat elke seconde voor een veel langere tijd in een echte nacht.

De eerste 5 seconden blijft het water koud. Dan sluit de tijdschakelaar en wordt het water heet. Bij 25 seconden gaat hij open en koelt het water langzaam af.

Selecteer de tijdschakelaar en verander zijn tijden **Aan om** en **Uit om**.

## maths

De boiler staat zo lang aan:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Een boiler van 3000 W gebruikt 3 kW. In energie is dat 3 kWh voor elk uur dat hij aan staat:

$$ E = P × t $$

## deeper:off-peak

Daltarieven rekenen minder voor stroom die 's nachts wordt gebruikt, als de vraag laag is. De tijdschakelaar wordt vaak ingesteld op een paar uur voor zonsopgang. Een goed geïsoleerd vat verliest maar een paar graden per dag, dus water dat om 4 uur is verwarmd, is 's avonds nog heet. Veel vaten hebben ook een thermostaat, die het element uitzet als het water ongeveer 60 °C is.
