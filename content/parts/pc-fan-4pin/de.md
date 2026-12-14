<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **4-Pin-PC-Lüfter** ist ein 12-V-Computerlüfter, den du steuern kannst.

Der blaue Draht ist PWM. Schick ihm ein PWM-Signal, um die Drehzahl einzustellen. Ohne Signal läuft er auf voller Kraft.

Der grüne Draht ist das Tachosignal. Er pulst zweimal pro Umdrehung. Er ist Open-Drain, gib ihm also einen Pull-up. Zähle die Impulse, um die Drehzahl auszurechnen.

Verbinde GND des Lüfters mit GND des Boards.
