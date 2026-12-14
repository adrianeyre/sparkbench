<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **SIM800L** is een kleine 2G-mobiele telefoon op een printplaatje. Een programma stuurt hem **AT-commando's** via de seriële poort (bijvoorbeeld `AT+CMGS` om een sms te sturen) en hij kan **sms'jes** sturen en lezen, **bellen** en **GPRS** gebruiken voor webverzoeken. Hier gaan sms'jes en gesprekken naar de **nagebootste telefoon**, en webverzoeken naar het **nepnetwerk**; er wordt nooit een echt netwerk gebruikt.

Stroom is het moeilijke deel. VCC heeft **3,4–4,4 V** nodig, zoals een li-ioncel of een buck-converter, en moet bij elke keer zenden **pieken van 2 A** leveren. De 3,3 V-pin van een board kan dat niet, dus de spanning zakt in en de module krijgt een **brown-out** en start opnieuw. **5 V maakt hem kapot.** Zet een grote condensator (ongeveer 1000 µF) tussen VCC en GND om te helpen bij de pieken.

Zijn RXD en TXD werken met logica van **2,8 V**: de pinnen van een board van 3,3 V passen erbij; vanaf een board van 5 V breng je TX omlaag met een spanningsdeler. Verzwak het signaal met **Mobiel signaal**; op 0 vindt hij het netwerk niet. Hij past bij alarmen die je een sms sturen, schakelaars op afstand en trackers ver van wifi.
