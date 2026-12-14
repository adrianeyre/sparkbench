<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-05** är en seriell Bluetooth-modul. Text som ett kort skickar in på dess RXD-stift kommer ut ur TXD-stiftet på modulen den är ihopparad med, och tvärtom, på 9600 baud. För kortet är den bara en seriell port.

Två HC-05 paras ihop när de har samma parnamn och den ena är master och den andra slave. Slå på **Låtsastelefon** i en slavs Inställningar så paras den med en låtsastelefon i stället. Du kan läsa och skriva den telefonens text i Nätverksmonitorn. STATE-stiftet är HIGH medan den är ihopparad.

Håll EN HIGH när den startar så börjar den i AT-kommandoläge på 38400 baud i stället. Då svarar den på kommandon som `AT`, `AT+NAME?` och `AT+ROLE=1`, som ändrar dess namn och roll. Kortet tar 3,6 V till 6 V på VCC, men RXD är en 3,3 V-ingång. Från ett 5 V-kort matar du RXD genom en spänningsdelare (1 kΩ och 2 kΩ).
