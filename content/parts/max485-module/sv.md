<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX485-modulen** gör ett korts serieport till **RS-485**: ett enda tvinnat ledningspar, A och B, som kan bära byte hundratals meter bort till många kort. Den är halv duplex, så bara en modul får prata åt gången. Sätt **DE** (sändare på) till HIGH för att prata och dra **RE** till LOW för att lyssna; de flesta kopplar ihop DE och RE till ett enda stift på kortet, HIGH medan det skickar och LOW resten av tiden. Vänta tills byten har gått ut (`Serial.flush()`) innan du sänker DE, annars försvinner slutet av meddelandet.

**DI** tar emot kortets TX och **RO** ger det den hör till kortets RX. Koppla varje moduls **A** till A och **B** till B: om de byts kommer inget fram. En lång buss behöver en **120 Ω-terminering** mellan A och B i varje ände. Modulen har en monterad; stäng av **120 Ω-terminering monterad** på varje modul mitt på en buss.

Den drivs med **5 V**; dess DI läser utan problem TX från ett 3,3 V-kort. Den passar för långa seriella länkar mellan kort, Modbus-sensorer och maskiner i fabriker och växthus.
