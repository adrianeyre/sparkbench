<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **Doppel-Motortreiber TB6612FNG** treibt zwei kleine Gleichstrommotoren vorwärts oder rückwärts an. Für jeden Motor legen IN1 und IN2 die Richtung fest und PWM die Geschwindigkeit; STBY muss high sein, damit er arbeitet.

Er liefert bis zu 1,2 A pro Motor bei bis zu 15 V und arbeitet mit 3,3-V- oder 5-V-Logik. Er verliert viel weniger Spannung als ein L298N, die Motoren bekommen also fast die gesamte Versorgung.

Er wird oft in kleinen Robotern eingesetzt.
