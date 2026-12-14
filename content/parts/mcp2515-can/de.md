<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **MCP2515-Modul** bringt ein Board an einen **CAN-Bus**, das Netz, das Autos und Maschinen benutzen. Der MCP2515-Controller spricht mit dem Board über **SPI** (SCK, SI, SO, CS und INT), und ein TJA1050-Transceiver treibt das Bus-Adernpaar, **CANH** und **CANL**, an der Schraubklemme.

Jede Nachricht hat eine Kennung, und wenn zwei Knoten gleichzeitig sprechen, gewinnt die kleinere Kennung, ohne dass eine der Nachrichten kaputtgeht. Alle anderen Knoten bestätigen eine gute Nachricht, also bekommt ein Knoten, der allein am Bus hängt, keine Antwort.

Das Modul hat einen **8-MHz-Quarz** (manche haben 16 MHz). Das Programm muss denselben Quarz angeben (`MCP_8MHZ`), sonst stimmt die Bitrate nicht und kein anderer Knoten versteht es. Jeder Knoten an einem Bus braucht dieselbe Bitrate. Setze an jedem Ende des Busses einen **120-Ω-Abschluss** zwischen CANH und CANL: Der **Jumper J1** steckt einen, hier die Einstellung **120-Ω-Abschluss gesteckt**. Verbinde CANH mit CANH und CANL mit CANL.

Für seinen Transceiver braucht es **5 V**. Es passt zur Fahrzeugdiagnose, zu Robotern und zu Maschinen, deren Steuerungen sich ein Adernpaar teilen.
