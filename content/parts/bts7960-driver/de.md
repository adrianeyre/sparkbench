<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **BTS7960**-Platine ist eine große H-Brücke für einen großen Gleichstrommotor. Sie verträgt bis zu 43 A und 27 V, deshalb hat sie einen Kühlkörper.

Lege R_EN und L_EN auf high, um sie einzuschalten. Schicke PWM an RPWM, um in eine Richtung zu fahren, mit LPWM auf low. Schicke PWM an LPWM, um in die andere Richtung zu fahren.

VCC ist die 5-V-Logikversorgung vom Board. B+ und B− nehmen den Motorakku auf. M+ und M− gehen zum Motor.

Ohne 5 V an VCC tut die Platine überhaupt nichts.
