<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **4-stellige 7-Segment-Anzeige** hält vier Ziffern in einem Block, mit nur 12 Pins. Bei dieser Version mit gemeinsamer Anode hat jede Ziffer ihren eigenen gemeinsamen Pin (D1 bis D4), der mit den Anoden ihrer acht LEDs verbunden ist. Die Segment-Pins (a bis g und dp) teilen sich alle vier Ziffern.

Das ist der Unterschied zur Version mit gemeinsamer Kathode: Hier wählst du eine Ziffer, indem du ihren Pin auf **high** legst, und ein Segment leuchtet, wenn sein Pin auf **low** liegt. Ein Programm, das für die eine geschrieben ist, zeigt auf der anderen nicht das Richtige, bis die Pegel vertauscht sind.

Um vier verschiedene Ziffern zu zeigen, wird **gemultiplext**: Wähle eine Ziffer, stelle ihre Segmente ein, warte ein paar Millisekunden und gehe dann weiter. Geht das schnell genug, verschmilzt dein Auge sie zu einer ruhigen Zahl. Setze an jeden Segment-Pin einen Widerstand.

Sie wird für Uhren, Timer und Zähler verwendet.
