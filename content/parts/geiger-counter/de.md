<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Geigerzähler** zählt ionisierende Strahlung. Seine lange Geiger-Müller-Röhre aus Glas ist mit Gas bei 400 V gefüllt: Jedes Teilchen, das hindurchfliegt, löst eine winzige Lawine aus Strom aus, die das Board in ein Klicken seines Summers, ein Blinken seiner LED und einen Puls an seinem Ausgang verwandelt.

Seine dreipolige Stiftleiste hat GND, 5V und VIN. Trotz seines Namens ist VIN der Ausgang: Er hat einen Pull-up-Widerstand und geht bei jeder Zählung für etwa 100 µs auf low. Verbinde ihn mit einem Pin des Boards und zähle die fallenden Flanken mit einem Interrupt. Die Zählungen kommen zufällig: etwa 151,5 pro Minute für jedes µSv/h, also ergibt die Hintergrundstrahlung (etwa 0,1 µSv/h) rund 15 pro Minute.

Stelle während eines Starts die **Strahlungsstärke** in µSv/h ein.
