<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Elektret-Mikrofonkapsel** ist das winzige runde Mikrofon in vielen Geräten. Eine dauerhaft geladene Membran sitzt über einem JFET-Transistor, dessen Drain der Anschluss + ist; der Anschluss − ist mit dem Metallgehäuse verbunden.

Sie braucht einen Vorwiderstand, etwa 2,2 kΩ, von + zur Versorgung. Dann liegt + etwas unter der Versorgungsspannung und wackelt mit dem Schall um ein paar Millivolt: viel zu wenig für einen Analog-Pin, also braucht sie einen Verstärker, etwa eine Transistorstufe oder einen Operationsverstärker, über einen Kondensator. Falsch herum angeschlossen, wird der JFET beschädigt.

Stelle während eines Starts die **Lautstärke** (dB) und die **Tonhöhe** ein.
