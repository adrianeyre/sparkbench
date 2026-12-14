## title

Fehler bei Sensorlampen

## summary

Jeder Sensor lässt im Ruhezustand eine LED leuchten. Ein Fehler hat das verhindert. Finde den Fehler in jeder Schaltung.

## question:ldr-lamp-backwards

Der GL5516 lässt bei Raumlicht Strom durch, aber die LED bleibt dunkel. Was ist falsch?

## hint:ldr-lamp-backwards

Prüfe, in welche Richtung die LED zeigt.

## explain:ldr-lamp-backwards

Die LED sitzt falsch herum, also sperrt sie den Strom.

## question:ldr-lamp-huge-resistor

Die LED ist viel zu schwach, um sie zu sehen. Welches Bauteil hat den falschen Wert?

## hint:ldr-lamp-huge-resistor

Lies den Wert des Widerstands ab.

## explain:ldr-lamp-huge-resistor

Der Widerstand hat 10 MΩ, viel zu groß. Etwa 330 Ω lassen die LED leuchten, wenn der Fotowiderstand im Raumlicht ist.

## question:ntc-loose

Die LED bleibt dunkel. Welches Bauteil steckt am falschen Platz?

## hint:ntc-loose

Prüfe beide Beine des Thermistors.

## explain:ntc-loose

Ein Bein des Thermistors steht in einer eigenen Reihe, also ist der Kreis unterbrochen.

## question:heat-led-backwards

Das Wärmeschalter-Modul hält OUT in einem kühlen Raum auf low, also sollte die LED leuchten. Sie bleibt dunkel. Was ist falsch?

## hint:heat-led-backwards

Prüfe, in welche Richtung die LED zeigt.

## explain:heat-led-backwards

Die LED sitzt falsch herum, also sperrt sie den Strom.

## question:gas-ground-loose

In sauberer Luft hält das Gassensor-Modul OUT auf low, also sollte die LED leuchten. Sie bleibt dunkel. Was ist falsch?

## hint:gas-ground-loose

Prüfe den GND-Pin des Moduls.

## explain:gas-ground-loose

Der GND-Pin des Moduls steht in einer eigenen Reihe. OUT hat keinen Weg zur Masse, also fließt kein Strom durch die LED.

## question:water-out-loose

Bei trockenen Platten hält das Wassersensor-Modul OUT auf low, also sollte die LED leuchten. Sie bleibt dunkel. Was ist falsch?

## hint:water-out-loose

Verfolge den OUT-Pin des Moduls bis zur LED.

## explain:water-out-loose

Der OUT-Pin des Moduls steht in einer eigenen Reihe. Er ist mit nichts verbunden, also erreicht kein Strom die LED.
