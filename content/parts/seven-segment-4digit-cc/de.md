<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **4-stellige 7-Segment-Anzeige** hält vier Ziffern in einem Block, mit nur 12 Pins. Bei dieser Version mit gemeinsamer Kathode hat jede Ziffer ihren eigenen gemeinsamen Pin (D1 bis D4), der mit den Kathoden ihrer acht LEDs verbunden ist. Die Segment-Pins (a bis g und dp) teilen sich alle vier Ziffern.

Du kannst also nicht alle vier Ziffern gleichzeitig mit verschiedenen Zahlen leuchten lassen. Stattdessen wird **gemultiplext**: Ziehe den Pin einer Ziffer auf low, stelle die Segmente für ihre Zahl ein, warte ein paar Millisekunden und gehe dann zur nächsten Ziffer. Geht das schnell genug, verschmilzt dein Auge die Blitze, und alle vier Ziffern scheinen zu leuchten. Das nennt man Trägheit des Auges.

Setze an jeden Segment-Pin einen Widerstand, nicht an die Ziffern-Pins, damit jedes Segment denselben sicheren Strom bekommt. Jede Ziffer leuchtet nur ein Viertel der Zeit, deshalb wirkt sie etwas dunkler als eine einzelne Ziffer.

Sie wird für Uhren, Timer und Zähler verwendet.
