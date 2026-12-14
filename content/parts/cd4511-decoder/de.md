<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4511** macht aus einer 4-Bit-Zahl eine Ziffer auf einer 7-Segment-Anzeige. Er steuert eine Anzeige mit gemeinsamer Kathode an, mit einem Widerstand an jedem Segment.

Lege die Zahl binär an A, B, C und D. A ist 1 wert, B 2, C 4 und D 8. Zahlen über 9 zeigen nichts an.

Halte LT̄ und BĪ auf high, sonst leuchten alle Segmente oder gar keins. Solange LE low ist, folgt die Anzeige den Eingängen. Mach LE high, und sie hält die Zahl fest.

Er läuft mit 3 V bis 15 V. Schau dir seine 6 und 9 an: Sie haben keine Striche oben und unten, deshalb sieht die 6 aus wie ein kleines b.
