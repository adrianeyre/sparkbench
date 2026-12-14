## title

Einen Lichtsensor auswählen

## summary

Ein Fotowiderstand (LDR) lässt mehr Strom durch, je heller das Licht ist. Nimm einen beliebigen LDR, damit eine LED bei Tageslicht leuchtet.

## complete

Dein LDR funktioniert wie ein Lichtschalter. Im Dunkeln hat er einen sehr hohen Widerstand, also kommt kaum Strom bei der LED an. Bei hellem Licht sinkt sein Widerstand auf ein paar hundert Ohm, und die LED leuchtet. Ein GL5516 und ein GL5539 erledigen dieselbe Aufgabe, aber der GL5539 beginnt bei einem höheren Widerstand.

## step:add-ldr

Füge einen **LDR** hinzu. Jeder passt: der **Fotowiderstand (LDR)**, der **Fotowiderstand (GL5516)** oder der **Fotowiderstand (GL5539)**. Ein Anschluss kommt neben den roten Draht, der andere neben den 330-Ω-Widerstand. Drücke **Start**, wähle dann den LDR aus und stelle seine **Lichtstärke** auf 1 lx, als wäre es Nacht. Die LED bleibt dunkel.

## step:shine-light

Jetzt ist es Tag. Wähle den LDR aus und erhöhe seine **Lichtstärke** auf 1000 lx. Die LED leuchtet.

## tip:shine-light

Wähle den LDR aus und schiebe dann die **Lichtstärke** nach oben, während die Schaltung läuft.

## hint:needs-ldr

Ziehe einen **LDR** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:ldr-not-in-loop

LDR, Widerstand und LED müssen eine Schleife vom roten zum schwarzen Draht bilden. Setze einen LDR-Anschluss neben den roten Draht und den anderen neben den Widerstand.

## hint:led-dark

Die LED leuchtet, sollte aber dunkel sein. Wähle den LDR aus und stelle die **Lichtstärke** auf 1 lx.

## hint:too-bright

Die LED leuchtet, sollte aber dunkel sein. Wähle den LDR aus und stelle die **Lichtstärke** auf 1 lx.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:still-dark

Die LED ist noch dunkel. Wähle den LDR aus und erhöhe die **Lichtstärke**, während die Schaltung läuft.

## deeper:ldr-curve

Ein LDR ist ein Stück Material, dessen Widerstand sinkt, wenn mehr Licht weitere Ladungsträger freisetzt. Der Abfall ist steil: Zehnmal mehr Licht senkt den Widerstand auf etwa ein Drittel bis ein Viertel. Ein GL5516 hat bei 10 lx etwa 7 kΩ. Ein GL5539 hat bei 10 lx etwa 50 kΩ, braucht also mehr Licht, bevor die LED leuchtet.
