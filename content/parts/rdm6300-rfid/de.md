<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **RDM6300** liest **125-kHz**-EM4100-Tags, die ältere Art von Karten und Schlüsselanhängern für Türen und Stempeluhren. Er braucht keine Bibliothek zum Starten: Kommt ein Tag nahe an seine flache Antennenspule, sendet er die ID des Tags aus **TX** mit **9600 Baud**, immer wieder, solange der Tag dort bleibt.

Jede Nachricht hat 14 Bytes: **0x02** zum Start, **10 Hex-Zeichen** (ein Versionsbyte und die 4-Byte-ID), **2 Hex-Zeichen** Prüfsumme (alle fünf Bytes per XOR verknüpft) und **0x03** zum Ende. Verbinde seinen TX mit dem RX des Boards; sein RX wird nicht benutzt.

Er läuft nur mit **5 V**. Seine Tags sind nicht dieselben wie 13,56-MHz-MIFARE-Karten: Ein RC522 oder PN532 kann sie nicht lesen, und er kann deren Tags nicht lesen. Mit dem Stimulus **Tag am Leser** wählst du einen Tag. Er passt zu Türzugängen, Stempeluhren und Futterautomaten für Haustiere, die jeden Tag erkennen.
