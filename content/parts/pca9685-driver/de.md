<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **PCA9685-Servotreiber** macht aus zwei I2C-Drähten 16 PWM-Ausgänge, sodass ein Mikrocontroller viele Servos steuern oder viele LEDs dimmen kann.

Du stellst seine Frequenz ein, 50 Hz für Servos, und dann, wann sich jeder Ausgang in jedem Zyklus ein- und ausschaltet. Die Servos werden am Anschluss V+ von einer eigenen Versorgung gespeist, nicht vom Mikrocontroller.

Er wird für Roboterarme, laufende Roboter und andere Projekte mit vielen Servos verwendet.
