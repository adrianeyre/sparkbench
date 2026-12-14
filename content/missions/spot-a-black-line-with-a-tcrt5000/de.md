## title

Eine schwarze Linie mit dem TCRT5000 erkennen

## summary

Ein TCRT5000 sendet Infrarotlicht auf den Boden und beobachtet, was zurückkommt. Eine schwarze Linie schickt weniger zurück.

## complete

Dein Linienerkenner funktioniert. Der TCRT5000 hat eine Infrarot-LED und einen Fototransistor nebeneinander. Weißer Boden wirft viel Licht zurück, also leitet der Fototransistor, und die LED bleibt aus. Eine schwarze Linie wirft wenig zurück, der Fototransistor sperrt, und der NPN-Transistor lässt die LED leuchten.

## step:add-sensor

Füge einen **Reflexsensor TCRT5000** hinzu. Sein A-Beinchen geht an den 220-Ω-Widerstand und sein K-Beinchen zum schwarzen Draht. Sein C-Beinchen geht an den 10-kΩ-Pull-up-Widerstand und sein E-Beinchen zum schwarzen Draht. Drücke **Start**. Der Boden ist weiß, also bleibt die LED dunkel.

## step:cross-the-line

Wähle den Sensor aus und schiebe die **Fläche darunter** auf 5 herunter, fast schwarz. Wenig Licht kommt zurück, und die LED geht an.

## tip:cross-the-line

Wähle den Sensor aus und schiebe dann die **Fläche darunter** herunter, während die Schaltung läuft.

## hint:needs-sensor

Ziehe einen **Reflexsensor TCRT5000** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:k-not-to-minus

Das K-Beinchen des Sensors muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:e-not-to-minus

Das E-Beinchen des Sensors muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:sensor-not-in-loop

Die Beinchen des Sensors müssen auf die Widerstände treffen: A geht an den 220-Ω-Widerstand und C an den 10-kΩ-Widerstand.

## hint:led-dark

Die LED leuchtet, aber der Boden ist weiß. Prüfe die Beinchen des Sensors.

## hint:led-lit-early

Die LED leuchtet, aber der Boden ist weiß. Prüfe die Beinchen des Sensors.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:surface-still-white

Die LED ist noch dunkel. Wähle den Sensor aus und schiebe die **Fläche darunter** Richtung Schwarz herunter.

## deeper:distance-matters

Der Sensor arbeitet am besten in etwa 2 oder 3 mm Abstand zur Fläche. Hebst du ihn höher, kommt weniger Licht zurück, selbst von weißem Papier. Deshalb montieren linienfolgende Roboter die Sensoren tief, knapp über dem Boden.
