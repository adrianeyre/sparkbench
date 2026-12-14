<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Windfahne** zeigt, aus welcher Richtung der Wind weht. Ihr Schwanz dreht einen Magneten über acht Reedschalter, jeder mit seinem eigenen Widerstand; zwischen zwei Schaltern schließen beide, deshalb hat sie 16 Stellungen, jede mit ihrem eigenen Widerstand, von 688 Ω bis 120 kΩ.

Sie hat zwei Drähte, A und B. Setze einen 10-kΩ-Widerstand von einem Draht an 5 V und verbinde den anderen Draht mit GND, und lies die Mitte an einem analogen Pin: Jede Richtung ergibt ihre eigene Spannung. Ordne den Messwert dem nächsten Wert in einer Tabelle der 16 Richtungen zu (Norden ist 33 kΩ, Osten 1 kΩ, Süden 3,9 kΩ, Westen 120 kΩ).

Stelle während eines Starts die **Windrichtung** in Schritten von 22,5° ein; sie springt auf die nächste ihrer 16 Richtungen.
