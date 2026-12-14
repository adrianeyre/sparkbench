<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **DRV8833** ist eine kleine Platine mit zwei H-Brücken. Sie kann zwei kleine Gleichstrommotoren oder einen Schrittmotor betreiben, mit 2,7 V bis 10,8 V.

Jeder Motor hat zwei Eingänge. Einer high und einer low dreht den Motor in eine Richtung. Tausche sie, und er dreht sich andersherum. Beide low lassen ihn auslaufen, und beide high bremsen ihn.

Für die Geschwindigkeit schickst du PWM an einen Eingang und hältst den anderen low.

EEP muss high sein, sonst schläft der Chip. Jeder Ausgang liefert bis zu etwa 1,5 A.
