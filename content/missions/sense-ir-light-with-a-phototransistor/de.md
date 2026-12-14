## title

IR-Licht mit einem Fototransistor erkennen

## summary

Ein IR-Fototransistor lässt Strom fließen, wenn Infrarotlicht auf ihn trifft. Nimm einen, um eine LED leuchten zu lassen, wenn das IR dunkel wird.

## complete

Dein IR-Detektor funktioniert. Infrarotlicht auf dem Fototransistor lässt Strom von seinem C-Anschluss zu seinem E-Anschluss fließen, also bleibt C niedrig. Unterbrichst du das Infrarot, hört er auf zu leiten. C steigt, und der NPN-Transistor schaltet die LED ein.

## step:add-photo

Füge einen **IR-Fototransistor** hinzu. Sein C-Anschluss geht in die Spalte, in der sich die beiden 10-kΩ-Widerstände treffen. Sein E-Anschluss kommt neben den schwarzen Draht. Drücke **Start**. Das IR-Licht ist hell, also bleibt die LED dunkel.

## step:cut-the-ir

Wähle den Fototransistor aus und schiebe das **IR-Licht** auf 0,01 mW/cm² herunter. Die LED geht an.

## tip:cut-the-ir

Wähle den Fototransistor aus und schiebe dann das **IR-Licht** nach unten, während die Schaltung läuft.

## hint:needs-photo

Ziehe einen **IR-Fototransistor** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:photo-not-in-loop

Durch den Fototransistor fließt kein Strom. Sein C-Anschluss muss mit den beiden 10-kΩ-Widerständen in einer Spalte liegen und sein E-Anschluss mit dem schwarzen Draht.

## hint:e-not-to-minus

Der E-Anschluss des Fototransistors muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:led-dark

Die LED leuchtet, aber das IR-Licht ist hell. Prüfe die Anschlüsse des Fototransistors.

## hint:led-lit-early

Die LED leuchtet, aber das IR-Licht ist hell. Prüfe die Anschlüsse des Fototransistors.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:ir-still-bright

Die LED ist noch dunkel. Wähle den Fototransistor aus und schiebe das **IR-Licht** auf 0,01 mW/cm² herunter.

## deeper:invisible-light

Deine Augen können Infrarotlicht nicht sehen, aber ein Fototransistor kann es. Licht auf seinem Basisbereich erzeugt einen Strom, der verstärkt wird wie der Strom in die Basis eines Transistors. Er wird in Fernbedienungen, Linien-Sensoren und Lichtschranken-Alarmen verwendet.
