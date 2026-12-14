<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **runder TFT-Bildschirm** zeigt volle Farbe in einem Kreis mit 1,28 Zoll Durchmesser. Sein Speicher hält trotzdem ein quadratisches Bild mit 240 mal 240 Pixeln, aber nur der Kreis in der Mitte ist zu sehen: Alles, was du in die Ecken zeichnest, liegt außerhalb des Glases.

Er spricht über SPI an SCL (dem Takt) und SDA (den Daten). CS wählt ihn aus, DC sagt Befehl oder Daten, und RST startet ihn neu. BL schaltet die Hintergrundbeleuchtung aus, wenn er auf low gezogen wird.

Zeichne Rundes mit der Mitte auf Pixel (120, 120): Skalen, Anzeigen und Uhrzeiger passen perfekt.

Er wird für Skalen, Anzeigen und Zifferblätter von Smartwatches verwendet.
