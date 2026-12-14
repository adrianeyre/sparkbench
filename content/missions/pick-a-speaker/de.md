## title

Einen Lautsprecher auswählen

## summary

Ein Lautsprecher ist eine Drahtspule. Ein Lautsprecher mit 4 Ω, 8 Ω oder 16 Ω braucht einen Widerstand, damit der 555 ihn treiben kann.

## complete

Dein Lautsprecher spielt einen Ton. Der 100-Ω-Widerstand begrenzt den Strom, damit der Timer die Spule treiben kann. Ein 4-Ω-Lautsprecher würde mehr Strom ziehen und ein 16-Ω-Lautsprecher weniger, weil die Spule das Einzige ist, was ihn begrenzt. Die Größe des Lautsprechers ändert, wie laut er ist, nicht wie hoch der Ton ist.

## step:add-resistor

Der 555-Timer ist bereit und macht einen Ton. Füge einen **Widerstand** vom Ausgang des Timers (Pin 3) zu einer freien Spalte hinzu. Wähle ihn aus und stelle den **Widerstand** auf 100 Ω.

## step:add-speaker

Füge einen **Lautsprecher** vom freien Bein des Widerstands zur −-Schiene hinzu. Ein **Lautsprecher (16 Ω)** ist ein guter Anfang. Ein **Lautsprecher (4 Ω)**, ein **Mini-Lautsprecher** oder der einfache Lautsprecher gehen auch. Sein +-Bein kommt an den Widerstand. Drücke **Start**.

## hint:needs-resistor

Ziehe einen **Widerstand** aus der Schublade **Bauteile** und stelle ihn auf 100 Ω.

## hint:short-circuit

Die Seiten + und − sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:resistor-not-on-output

Ein Bein des Widerstands muss sich eine Spalte mit dem Ausgang des Timers teilen, Pin 3.

## hint:needs-speaker

Ziehe einen **Lautsprecher** aus der Schublade **Bauteile**.

## hint:speaker-not-in-chain

Die Kette muss so verlaufen: Pin 3, der Widerstand, das +-Bein des Lautsprechers, das −-Bein des Lautsprechers, die −-Schiene.

## hint:keep-running

Lass die Schaltung noch etwas länger laufen.

## hint:no-sound

Im Lautsprecher fließt kaum Strom. Prüfe die Beine des Lautsprechers und den Widerstand.

## hint:stuck-on

Es fließt die ganze Zeit Strom. Prüfe, dass der Timer seinen Kondensator hat.

## deeper:coil-and-resistor

Bei Gleichstrom ist ein Lautsprecher nur seine Spule. Der 100-Ω-Widerstand und die 16-Ω-Spule liegen in Reihe, also gilt bei hohem Ausgang

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Ein 4-Ω-Lautsprecher würde hier etwa 41 mA ziehen. Der Widerstand übernimmt den größten Teil der Begrenzung, sonst würde eine kleine Spule allein zu viel Strom aus dem Timer ziehen.
