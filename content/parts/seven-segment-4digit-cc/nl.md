<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **4-cijferig 7-segmentdisplay** heeft vier cijfers in één blok, op maar 12 pinnen. Bij deze versie met gemeenschappelijke kathode heeft elk cijfer een eigen gemeenschappelijke pin (D1 tot D4), verbonden met de kathodes van zijn acht leds. De segmentpinnen (a tot g en dp) worden gedeeld door alle vier de cijfers.

Je kunt dus niet alle vier de cijfers tegelijk met verschillende getallen laten branden. In plaats daarvan gebruik je **multiplexen**: trek de pin van één cijfer laag, zet de segmenten voor zijn getal, wacht een paar milliseconden en ga dan door naar het volgende cijfer. Als dat snel genoeg gaat, mengt je oog de flitsen en lijken alle vier de cijfers te branden. Dit heet nawerking van het oog (persistence of vision).

Zet een weerstand op elke segmentpin, niet op de cijferpinnen, zodat elk segment dezelfde veilige stroom krijgt. Elk cijfer brandt maar een kwart van de tijd, dus het lijkt iets zwakker dan een los cijfer.

Het wordt gebruikt voor klokken, timers en tellers.
