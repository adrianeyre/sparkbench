## title

Einen Geräuschsensor auswählen

## summary

Ein Geräuschsensor-Modul hebt seinen Ausgang an, wenn es ein lautes Geräusch hört. Lass damit eine LED bei einem Klatschen blinken.

## complete

Dein Klatschlicht funktioniert. Das Mikrofon des Moduls lauscht, und OUT geht auf high, wenn der Schall seine Schwelle überschreitet. Die LED leuchtet, solange OUT high ist. Ein Klopfsensor ist dafür gebaut, ein Klopfen auf einer Fläche zu hören, und zieht seinen Ausgang stattdessen nach unten, also würde seine LED andersherum laufen.

## step:add-module

Füge ein **Geräuschsensor**-Modul hinzu. Der **Geräuschsensor** oder das **Große Geräuschsensor-Modul** geht. Sein VCC kommt neben den roten Draht, sein GND neben den schwarzen Draht und sein OUT neben den 330-Ω-Widerstand. Drücke **Start**. Der Raum ist ruhig, also bleibt die LED dunkel.

## step:clap

Wähle das Modul aus und senke die **Ruhe** auf 10 %, als hätte jemand geklatscht. Die LED leuchtet.

## tip:clap

Wähle das Modul aus und schiebe dann die **Ruhe** nach unten, während die Schaltung läuft.

## hint:needs-module

Ziehe ein **Geräuschsensor**-Modul aus der Schublade **Bauteile**.

## hint:short-circuit

Die Seiten + und − sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-plus

VCC des Moduls muss sich eine Spalte mit dem roten Draht teilen.

## hint:gnd-not-to-minus

GND des Moduls muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:out-not-to-led

OUT des Moduls muss sich eine Spalte mit dem 330-Ω-Widerstand teilen.

## hint:led-dark

Die LED leuchtet, aber der Raum ist ruhig. Prüfe, dass OUT nicht mit dem roten Draht verbunden ist.

## hint:led-lit-early

Die LED leuchtet, aber der Raum ist ruhig. Prüfe, dass OUT nicht mit dem roten Draht verbunden ist.

## hint:led-lit

Der LED-Strom stimmt noch nicht.

## hint:too-quiet

Die LED ist noch dunkel. Wähle das Modul aus und senke die **Ruhe** auf 10 %.

## deeper:sensitivity-dial

Ein echtes Geräuschmodul hat ein kleines Rädchen, das einstellt, wie laut ein Geräusch sein muss. Hier steht der Stimulus **Ruhe** für den Schallpegel: wenig Ruhe heißt lautes Geräusch. Der Geräuschsensor schaltet bei 40 %, der große bei 60 % und der Klopfsensor bei 20 %.
