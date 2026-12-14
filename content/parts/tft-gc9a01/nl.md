<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **rond TFT-scherm** toont volledige kleuren in een cirkel van 1,28 inch breed. Zijn geheugen bewaart nog steeds een vierkant plaatje van 240 bij 240 pixels, maar alleen de cirkel in het midden is te zien: alles wat je in de hoeken tekent, valt buiten het glas.

Het praat via SPI op SCL (de klok) en SDA (de data). CS kiest het, DC zegt opdracht of data, en RST start het opnieuw op. BL zet de achtergrondverlichting uit als hij laag getrokken wordt.

Teken ronde dingen met pixel (120, 120) als middelpunt: wijzerplaten, meters en klokwijzers passen er perfect op.

Het wordt gebruikt voor wijzerplaten, meters en smartwatchschermen.
