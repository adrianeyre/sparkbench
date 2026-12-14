<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC595** ist ein Schieberegister mit Latch (Zwischenspeicher): ein Chip mit 16 Pins, der aus drei Pins acht Ausgänge macht. Du schickst ihm ein Byte, ein Bit nach dem anderen. Jede steigende Flanke am Takt-Pin (SRCLK) schiebt den Daten-Pin (SER) hinein, und eine steigende Flanke am Latch-Pin (RCLK) kopiert alle acht Bits auf einmal auf die Ausgänge QA bis QH.

Output Enable (OE) muss auf low liegen, damit die Ausgänge treiben. QH' gibt Bits an einen zweiten 595 weiter, sodass du sie verketten kannst.

Auf dem Motor-Shield hält er die acht Richtungsbits für die vier Motoren, eingestellt von der Bibliothek `AFMotor` über die Pins 8, 4 und 12.
