<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieser **RGB-LED-Ring** hat 12 Farb-LEDs im Kreis. Jede LED hat einen winzigen Chip im Inneren (WS2812B-Art), du kannst also jeder LED ihre eigene Farbe geben.

Das Board schickt alle Farben über einen Datendraht an DIN. Jede LED behält ihre eigene Farbe und gibt den Rest über DOUT weiter, sodass sich Ringe und Streifen verketten lassen.

Jede LED zieht bei vollem Weiß bis zu 60 mA. Ein kleiner Widerstand (300 bis 500 Ω) im Datendraht und ein großer Kondensator an der Versorgung helfen, dass es zuverlässig läuft. Er läuft mit 5 V.
