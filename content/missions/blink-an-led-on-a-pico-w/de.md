## title

Eine LED auf dem Pico W blinken lassen

## summary

Eine Platine im Pico-W-Stil hat WLAN, und ihre eigene kleine LED hängt am WLAN-Chip. Schließe eine zweite LED an Pin GP15 an und sieh zu, wie die beiden sich abwechseln.

## complete

Die beiden LEDs wechseln sich ab. Das Programm auf dem Pico W schaltet seine eigene LED und Pin GP15 jede halbe Sekunde gegensätzlich. Die eigene LED hat keine Pin-Nummer: Sie sitzt am WLAN-Chip, deshalb nennt MicroPython sie Pin("LED"). Deine LED braucht einen Widerstand, denn ein Pin kann seinen eigenen Strom nicht begrenzen.

## step:add-led

Die **Platine im Pico-W-Stil** liegt auf der **Werkbank**, ihr Programm ist geladen. Wähle sie aus und lies das Programm. Setze einen **Widerstand** von Pin **GP15** zum langen Beinchen (der Anode) einer **LED**. Stecke das kurze Beinchen der LED in die Spalte des **GND**-Pins der Platine. Drücke **Hinweis**, um zu sehen, wohin sie gehören.

## step:run

Drücke **Start**. Beobachte deine LED und die kleine auf der Platine. Sie wechseln sich ab.

## tip:run

Drücke **Start** und sieh zu, wie die beiden LEDs sich abwechseln.

## hint:needs-led

Ziehe eine **LED** aus der Schublade **Bauteile**.

## hint:needs-resistor

Ziehe einen **Widerstand** aus der Schublade **Bauteile**.

## hint:led-not-wired

Widerstand und LED müssen einen Weg vom Pin **GP15** der Platine zu ihrem Pin **GND** bilden. Das lange Beinchen der LED (die Anode) muss zum Widerstand zeigen.

## hint:led-dark

Drücke **Start** und warte eine Sekunde. Die LED leuchtet, solange die Platine GP15 auf High hält.

## deeper:why-resistor

Ein Pin der Platine liefert 3,3 V. Eine rote LED verbraucht etwa 2 V, also bekommt der Widerstand den Rest:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Das ist hell genug und sicher. Ein Pin kann nicht viel mehr als 12 mA liefern, also schützt der Widerstand auch die Platine.
