<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **4-Kanal-Relaismodul** hat vier Relais, jedes mit eigenem Eingang. Damit kann ein Board Lampen, Pumpen und andere Lasten schalten.

Verbinde VCC mit 5 V, GND mit GND und IN1 bis IN4 mit Board-Pins. Die Eingänge sind low-aktiv: Setze einen Pin auf LOW, und sein Relais klickt an. Seine rote LED leuchtet dann auch.

Jedes Relais hat drei Schraubklemmen. COM ist mit NC verbunden, wenn das Relais aus ist, und mit NO, wenn es an ist.

Die Eingänge laufen über Optokoppler. Der Jumper JD-VCC verbindet die Versorgung der Relais mit VCC. Nimm ihn ab und versorge JD-VCC mit eigenen 5 V, um die Relais vom Board getrennt zu halten.
