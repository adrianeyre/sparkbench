<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Laserdiode** erzeugt einen dünnen roten Strahl. Diese hat 650 nm und 5 mW, in einem kleinen Metallbecher mit drei Anschlüssen.

Versorge COM über einen Widerstand von +, und verbinde LD mit −. Unter etwa 20 mA glimmt sie nur. Darüber lasert sie, und du siehst den Strahl. 30 mA sind ungefähr richtig, nimm also 100 Ω an 5 V. Betreibe sie nie ohne Widerstand: Über 40 mA brennt sie durch.

PD ist ein winziger Lichtsensor im Becher. Sein Strom folgt dem Laser, damit ein Treiber die Leistung konstant halten kann.

Schau niemals in den Strahl.
