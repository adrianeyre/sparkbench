## title

Rechnen mit Robotermotoren

## summary

Ein Batteriehalter mit vier AA-Zellen versorgt die Radmotoren eines Roboters. Rechne aus, was die Motoren und die Status-LED bekommen.

## question:motor-voltage

Ein Halter mit vier 1,5-V-Zellen versorgt beide Radmotoren über einen Schalter, nebeneinander (parallel). Welche Spannung erreicht den Anschluss L+ des linken Motors?

## explain:motor-voltage

Vier Zellen in Reihe ergeben 4 × 1,5 V = 6 V. Nebeneinander bekommt jeder Motor die vollen 6 V, abzüglich eines kleinen Verlusts im Halter.

## question:motors-in-series

Jetzt liegen die beiden Motoren in Reihe an den 6 V: L− ist mit R+ verbunden. Welche Spannung liegt am Punkt zwischen ihnen?

## explain:motors-in-series

Zwei gleiche Motoren in Reihe teilen sich die Spannung gleichmäßig, wie zwei gleiche Widerstände. Jeder bekommt 3 V, also liegt der Punkt dazwischen bei 3 V.

## question:red-status-led

Eine rote Status-LED (etwa 2 V) und ein 470-Ω-Widerstand liegen an der 6-V-Versorgung. Wie viel Strom nimmt die LED auf?

## explain:red-status-led

Am Widerstand fallen 6 V − 2 V = 4 V ab. Dann ist 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Tausche gegen eine grüne Status-LED (etwa 2,1 V) und einen 330-Ω-Widerstand. Wie viel Strom nimmt sie jetzt auf?

## explain:green-status-led

Am Widerstand fallen 6 V − 2,1 V = 3,9 V ab. Dann ist 3,9 V ÷ 330 Ω ≈ 12 mA.
