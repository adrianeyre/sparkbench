## title

Ein Soundmodul abspielen

## summary

Ein Soundmodul spielt ganz von selbst, wenn es Strom hat. Eine Spieluhr, eine Sirene oder eine Klingel braucht nur eine Versorgung und einen Schalter.

## complete

Das Modul spielt, solange der Schalter an ist. Diese Module haben die Melodie oder den Klang eingebaut. VCC versorgt sie mit Strom, GND schließt den Kreis, und der Schalter schaltet sie ein und aus. Tausche eine Sirene, einen Uhrengong oder eine Telefonklingel ein, und die Schaltung bleibt gleich.

## step:add-module

Füge ein **Soundmodul** hinzu. Ein **Spieluhrmodul** ist ein guter Anfang. Ein **Tonmodul**, ein **Sirenenmodul**, eine **elektrische Klingel**, eine **Telefonklingel** oder ein **Uhrengong-Modul** gehen auch. Sein GND-Anschluss kommt neben den schwarzen Draht. Lass seinen VCC-Anschluss vorerst in einer eigenen Spalte.

## step:add-switch

Füge einen **Kippschalter** vom roten Draht zum VCC-Anschluss des Moduls hinzu. Drücke **Start**. Wähle den Schalter aus und schalte ihn **an**. Das Modul beginnt zu spielen.

## hint:needs-module

Ziehe ein **Soundmodul**, zum Beispiel ein Spieluhrmodul, aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:module-ground

Der GND-Anschluss des Moduls muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:needs-switch

Ziehe einen **Kippschalter** aus der Schublade **Bauteile**.

## hint:switch-not-in-chain

Der Schalter kommt zwischen den roten Draht und den VCC-Anschluss des Moduls. Je ein Schalteranschluss teilt sich eine Spalte mit beiden.

## hint:module-current

Das Modul bekommt noch nicht den richtigen Strom.

## hint:module-silent

Es fließt kein Strom. Wähle den Schalter aus und schalte ihn **an**.

## deeper:inside-the-module

Jedes Modul ist eine winzige Platine mit eigenem Chip. Es spielt denselben Klang, solange es Strom hat. Innen zieht eine widerstandsähnliche Last einen gleichmäßigen Strom. Bei 5 V nimmt ein Modul mit einer Last von 250 Ω etwa

$$ I = 5 V / 250 Ω = 20 mA $$

Ein Schalter und eine kleine Batterie reichen also aus.
