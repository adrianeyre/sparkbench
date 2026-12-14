<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Kippwaagen-Regenmesser** misst, wie viel Regen fällt. Ein Trichter lässt den Regen in eine kleine Wippe tropfen, die auf jeder Seite einen Behälter hat. Wenn einer mit 0,2794 mm Regen voll ist, kippt er, leert sich und bringt den anderen unter den Trichter, und ein Magnet daran schließt kurz einen Reedschalter.

Er hat zwei Drähte, A und B: die beiden Enden des Schalters. Verbinde einen mit einem Pin des Boards, der als INPUT_PULLUP eingestellt ist, und den anderen mit GND, und zähle jeden kurzen LOW-Impuls, am besten mit einem Interrupt: Niederschlag in mm = Kippungen × 0,2794.

Stelle während eines Starts den **Niederschlag** in mm/h ein; starker Regen sind 10 mm/h oder mehr.
