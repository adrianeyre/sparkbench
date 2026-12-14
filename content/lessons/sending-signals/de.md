## title

Signale senden

## summary

Ein Board sendet eine Nachricht in Blitzen aus Infrarotlicht, und ein anderes liest sie.

## overview

Eine Fernbedienung hat kein Kabel zum Fernseher. Sie sendet ihre Nachricht als Blitze von **Infrarotlicht**. Du kannst es nicht sehen, aber der Fernseher kann es.

Die Blitze sind nicht zufällig. Sie bilden ein Muster aus kurzen und langen Pausen. Das ist ein Code. Der Sender macht den Code, und der Empfänger liest ihn zurück. Beide müssen sich auf den Code einigen. Fernbedienungen benutzen oft einen namens **NEC**.

Der Empfänger ist ein kleines Bauteil mit Sensor und Chip in einem. Er ignoriert gleichmäßiges Licht und lauscht auf das Muster. Er gibt das saubere Ergebnis an einen Pin eines Boards weiter.

## components

- **Batterie**: 9 V, für beide Boards.
- **Sender-Board**: ein Mikrocontroller mit einem Programm. Es sendet die Tasten 1, 2 und 3, eine pro Sekunde.
- **Widerstand**: 220 Ω, damit die Infrarot-LED sicher bleibt.
- **Infrarot-LED**: sendet die Blitze.
- **IR-Empfänger**: liest die Blitze.
- **Empfänger-Board**: ein zweiter Mikrocontroller. Sein Programm liest jede Nachricht und schaltet die LED um.
- **LED und Widerstand**: gelb, mit 330 Ω.

## circuit

Drücke **Start** und öffne den **Serieller Monitor** für das Empfänger-Board. Einmal pro Sekunde zeigt es eine neue Taste: 12, 24 und 94.

Jedes Mal schaltet die gelbe LED um. Kein Draht verbindet die Signale der beiden Boards. Die Nachricht überquert die Lücke als Licht.

Wähle jedes Board aus, um sein Programm zu lesen. Drehe die Infrarot-LED falsch herum, und nichts kommt durch.

## maths

An der Infrarot-LED liegen etwa 1,2 V. Der Widerstand nimmt den Rest des 5-V-Pins:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Der Code wird mit etwa 38 000 Blitzen pro Sekunde gesendet. Das ist der **Träger**. Der Empfänger lauscht nur auf diese Rate. So lässt er sich weder von einer Lampe noch von der Sonne täuschen.

Eine NEC-Nachricht hat 32 Bit. Jedes Bit dauert etwa 1,1 bis 2,2 ms. Eine Nachricht dauert also etwa {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Licht ist nur eine Möglichkeit, ein Signal zu senden. Zwei Boards können auch über Drähte miteinander reden. Das heißt **seriell**, mit einem Draht für jede Richtung. Funk geht ganz ohne Drähte und ohne Sichtverbindung. Alle erledigen dieselbe Aufgabe. Ein Sender macht aus einer Nachricht ein Muster, und ein Empfänger macht aus dem Muster wieder die Nachricht.
