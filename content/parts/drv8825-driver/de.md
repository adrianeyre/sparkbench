<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **Schrittmotortreiber DRV8825** funktioniert wie der A4988: Impulse auf STEP bewegen einen bipolaren Schrittmotor, und DIR legt die Richtung fest. Er verträgt bis zu 45 V und kann jeden Schritt in 32 Mikroschritte teilen.

Er erzeugt seine Logikversorgung selbst aus der Motorversorgung und hat deshalb keinen VDD-Pin. M0, M1 und M2 wählen die Mikroschrittgröße, und der Pin FLT geht auf low, wenn sich der Chip abschaltet.

Er wird dort eingesetzt, wo ein Schrittmotor mehr Spannung oder eine sanftere Bewegung braucht.
