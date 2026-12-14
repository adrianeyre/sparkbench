<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **MAX485-Modul** macht aus der seriellen Schnittstelle eines Boards **RS-485**: ein verdrilltes Adernpaar, A und B, das Bytes über Hunderte von Metern zu vielen Boards tragen kann. Es arbeitet halbduplex, also darf immer nur ein Modul gleichzeitig sprechen. Setze **DE** (Treiber an) auf HIGH, um zu sprechen, und ziehe **RE** auf LOW, um zuzuhören. Die meisten verbinden DE und RE mit einem einzigen Pin des Boards: HIGH beim Senden und sonst LOW. Warte, bis die Bytes hinaus sind (`Serial.flush()`), bevor du DE senkst, sonst geht das Ende der Nachricht verloren.

**DI** nimmt den TX des Boards, und **RO** gibt, was es hört, an den RX des Boards. Verbinde bei jedem Modul **A** mit A und **B** mit B: Vertauscht kommt nichts durch. Ein langer Bus braucht an jedem Ende einen **120-Ω-Abschluss** zwischen A und B. Das Modul hat einen eingebaut; schalte **120-Ω-Abschluss gesteckt** bei jedem Modul in der Mitte eines Busses aus.

Es läuft mit **5 V**; sein DI liest den TX eines 3,3-V-Boards problemlos. Es passt zu langen seriellen Verbindungen zwischen Boards, zu Modbus-Sensoren und zu Maschinen in Fabriken und Gewächshäusern.
