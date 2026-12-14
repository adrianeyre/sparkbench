<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Schalensternanemometer** misst die Windgeschwindigkeit. Drei Schalen auf einer Achse drehen sich im Wind, und ein Magnet auf der Achse schließt einmal pro Umdrehung einen Reedschalter. Der Schalter schließt einmal pro Sekunde für je 2,4 km/h Wind.

Er hat zwei Drähte, A und B: die beiden Enden des Schalters. Verbinde einen mit einem Pin des Boards, der als INPUT_PULLUP eingestellt ist, und den anderen mit GND; der Pin liest LOW, solange der Schalter geschlossen ist (hier eine halbe Umdrehung lang). Zähle die fallenden Flanken über ein paar Sekunden, am besten mit einem Interrupt: km/h = Schließungen pro Sekunde × 2,4.

Stelle die **Windgeschwindigkeit** während eines Starts ein. In einer Wetterstation sitzt er neben der Windfahne und dem Regenmesser.
