## title

Ein Hauslicht, das aufpasst

## summary

Verdrahte einen Bewegungsmelder mit einer Lampe, damit sie leuchtet, wenn sich jemand bewegt.

## complete

Der Bewegungsmelder schaltete die Lampe ein, solange er Bewegung sah, hielt sie dann für seine Nachlaufzeit an und ließ sie los. Arbeite nie an echter Netzspannung: das hier ist eine Simulation.

## step:wire-the-pir

Füge einen **Bewegungsmelder** hinzu. Verbinde L der Versorgung mit seinem **L** und sein **Lout** mit L der Lampe.

## step:someone-moves

Drücke **Start**. Wähle den Bewegungsmelder aus und schalte seine **Bewegung** ein. Die Lampe leuchtet.

## step:they-leave

Schalte die Bewegung aus. Die Lampe bleibt für die Nachlaufzeit von 2 Sekunden an und geht dann aus.

## tip:wire-the-pir

Der Bewegungsmelder kommt in den Außenleiter, wie ein Wandschalter.

## tip:someone-moves

Drücke zuerst Start. Schalte dann die Bewegung des Bewegungsmelders ein.

## tip:they-leave

Schalte die Bewegung aus und lass die Schaltung ein paar Sekunden laufen.

## hint:pir-live

Verbinde L der Versorgung mit L des Bewegungsmelders.

## hint:pir-lamp

Verbinde Lout des Bewegungsmelders mit L der Lampe.

## hint:lamp-dark

Die Lampe leuchtet nicht. Läuft die Schaltung, und ist die Bewegung an?

## hint:lamp-still-lit

Die Lampe leuchtet noch. Schalte die Bewegung aus und lass die Schaltung weiterlaufen.

## deeper:hold-time

Ein PIR-Sensor sieht Wärmeänderungen, wenn sich jemand bewegt. Eine still stehende Person kann aus dem Blickfeld verschwinden, deshalb hält der Schalter das Licht nach der letzten Bewegung noch eine Weile an. Echte Geräte lassen dich diese Zeit einstellen.
