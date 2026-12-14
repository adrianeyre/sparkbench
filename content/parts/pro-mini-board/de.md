<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Board im Pro-Mini-Stil** ist ein winziges Board rund um den ATmega328P, denselben Chip wie beim Board im Uno-Stil, aber ohne USB-Buchse und ohne USB-Seriell-Chip. Dadurch bleibt es klein und günstig für Bauten, in denen das Board eingebaut bleibt.

Um ein Programm hochzuladen oder den seriellen Monitor zu nutzen, schließe einen **USB-Seriell-Adapter** an seine sechspolige Programmierleiste an: TXD des Adapters an RXI des Boards, RXD an TXO des Boards und GND an GND. Ohne Adapter geht der serielle Text des Boards nirgendwohin.

Versorge es mit stabilen 5 V oder 3,3 V an VCC oder mit 6–12 V an RAW über seinen eigenen Spannungsregler. Seine Einstellung wählt 5 V oder 3,3 V. Mehr als 5,5 V an VCC, mehr als 12 V an RAW oder falsch herum angeschlossene Versorgung beschädigen es.
