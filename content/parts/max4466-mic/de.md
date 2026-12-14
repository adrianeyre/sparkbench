<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **MAX4466-Mikrofonmodul** ist ein Elektretmikrofon mit einem kleinen Verstärker, dessen Verstärkung du mit einem Trimmer einstellst, von 25× bis 125× (die Einstellung **Verstärkung**).

Seine drei Pins sind OUT, GND und VCC (2,4–5,5 V). OUT ruht bei der halben Versorgung und schwingt mit dem Ton auf und ab, bis an die Versorgungsgrenzen. Um zu messen, wie laut es ist, lies OUT an einem analogen Pin viele Male über etwa 50 ms und ziehe den kleinsten vom größten Messwert ab: Das ist der Spitze-Spitze-Ausschlag.

Stelle während eines Starts die **Lautstärke** (dB) und die **Tonhöhe** ein. Der Simulator benutzt nie das Mikrofon deines Computers.
