<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4060** ist ein Zähler mit eigenem Takt. Gib ihm zwei Widerstände und einen Kondensator, und er tickt von selbst.

Setze einen Widerstand von φŌ (Pin 10) an einen Verbindungspunkt, einen Kondensator von φO (Pin 9) an denselben Punkt und einen größeren Widerstand von dort an φI (Pin 11). Er tickt mit etwa 1 ÷ (2,2 × R × C).

Jeder Ausgang tickt halb so schnell wie der davor. Q4 ist der Takt ÷ 16, und Q14 ist ÷ 16.384. So wird aus einem schnellen Ticken ein langsames Blinken oder ein langer Timer.

Ein high an MR hält den Takt an und setzt den Zählerstand auf 0. Er ist ein CMOS-Chip, der mit 3 V bis 15 V läuft.
