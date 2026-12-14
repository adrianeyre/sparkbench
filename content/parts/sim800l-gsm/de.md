<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **SIM800L** ist ein kleines 2G-Handy auf einer Platine. Ein Programm schickt ihm **AT-Befehle** über die serielle Schnittstelle (zum Beispiel `AT+CMGS`, um eine SMS zu senden), und er kann **SMS** senden und lesen, **Anrufe** machen und **GPRS** für Webanfragen nutzen. Hier gehen SMS und Anrufe an das **simulierte Handy** und Webanfragen ins **Spielnetz**; ein echtes Netz wird nie benutzt.

Der Strom ist der schwierige Teil. VCC braucht **3,4–4,4 V**, etwa aus einem Li-Ionen-Akku oder einem Abwärtswandler, und muss bei jedem Senden **Stromstöße von 2 A** liefern. Der 3,3-V-Pin eines Boards schafft das nicht, also sackt die Spannung ab, und das Modul hat einen **Brownout** und startet neu. **5 V beschädigen es.** Setze einen großen Kondensator (etwa 1000 µF) zwischen VCC und GND, um bei den Stromstößen zu helfen.

Seine RXD und TXD arbeiten mit **2,8-V**-Logik: Die Pins eines 3,3-V-Boards passen dazu; von einem 5-V-Board aus senkst du TX mit einem Spannungsteiler. Mit dem Stimulus **Mobilfunksignal** schwächst du das Signal; bei 0 findet er kein Netz. Er passt zu Alarmanlagen, die dir eine SMS schicken, zu Fernschaltern und zu Trackern weit weg von WLAN.
