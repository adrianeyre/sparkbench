<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **relaismodule met 4 kanalen** heeft vier relais, elk met een eigen ingang. Hiermee kan een board lampen, pompen en andere belastingen schakelen.

Verbind VCC met 5 V, GND met GND en IN1 tot IN4 met pinnen van het board. De ingangen zijn actief laag: zet een pin op LOW en zijn relais klikt aan. Zijn rode led gaat dan ook branden.

Elk relais heeft drie schroefklemmen. COM is verbonden met NC als het relais uit staat, en met NO als het aan staat.

De ingangen gaan via optocouplers. De jumper JD-VCC verbindt de voeding van de relais met VCC. Haal hem eraf en voed JD-VCC met een eigen 5 V om de relais gescheiden te houden van het board.
