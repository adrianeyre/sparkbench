## title

Mit Kopfhörern hören

## summary

Ohrhörer und Kopfhörer sind so empfindlich, dass ein schwaches Signal reicht. Ein Widerstand schützt den 555.

## complete

Du kannst den Ton in deinen Kopfhörern hören. Der 1-kΩ-Widerstand hält den Strom niedrig, etwa 5 mA, und das reicht reichlich für eine 16-Ω-Kopfhörerspule. Ein Summer bliebe bei so wenig stumm. Eine so leichte Spule macht schon bei einem kleinen Anstoß Ton.

## step:add-resistor

Der 555-Timer ist bereit und macht einen Ton. Füge einen **Widerstand** vom Ausgang des Timers (Pin 3) zu einer freien Spalte hinzu. Sein Wert von 1 kΩ passt genau.

## step:add-phones

Füge **Kopfhörer** vom freien Bein des Widerstands zur −-Schiene hinzu. Ein **Ohrhörer** geht auch. Das +-Bein geht an den Widerstand. Drücke **Start**.

## hint:needs-resistor

Ziehe einen **Widerstand** aus der Schublade **Bauteile**. Sein Wert ist 1 kΩ.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:resistor-not-on-output

Ein Bein des Widerstands muss mit dem Ausgang des Timers, Pin 3, in einer Spalte liegen.

## hint:needs-phones

Ziehe **Kopfhörer** oder einen **Ohrhörer** aus der Schublade **Bauteile**.

## hint:phones-not-in-chain

Die Kette muss so laufen: Pin 3, der Widerstand, das +-Bein der Kopfhörer, das −-Bein der Kopfhörer, die −-Schiene.

## hint:keep-running

Lass die Schaltung noch etwas länger laufen.

## hint:no-sound

Es fließt kaum Strom. Prüfe die Beine der Kopfhörer und den Widerstand.

## hint:stuck-on

Es fließt die ganze Zeit Strom. Prüfe, ob der Timer seinen Kondensator hat.

## deeper:sensitive-coil

Kopfhörer haben 16 Ω und ein Ohrhörer etwa 32 Ω. Mit dem 1-kΩ-Widerstand beträgt der Strom

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Die Spannung an den Kopfhörern beträgt nur etwa 70 mV. Eine so leichte Spule bewegt eine winzige Membran, und mehr braucht dein Ohr nicht.
