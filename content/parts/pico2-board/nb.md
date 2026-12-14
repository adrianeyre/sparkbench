<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Pico 2-lignende kort** er den raskere etterfølgeren til det Pico-lignende kortet. Det har RP2350-brikken, de samme 40 pinnene i samme rekkefølge og den samme 3,3 V-logikken, så en krets bygget for Pico virker her også. Den egne LED-en sitter på GP25.

Den store forskjellen er at de fleste GPIO-pinnene tåler 5 V: et 5 V-signal fra en sensor kan gå rett inn i en pinne uten å skade den. De analoge pinnene GP26, GP27 og GP28 gjør ikke det, så hold 5 V unna dem. Utgangene går fortsatt på 3,3 V.

Bruk det til MicroPython- eller C-prosjekter som trenger mer fart, eller som leser 5 V-sensorer, for eksempel ekkoet fra en ultralyd-avstandssensor.
