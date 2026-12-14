<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-06** är en seriell Bluetooth-modul, den enklare kusinen till HC-05. Koppla den till ett korts serieport så går det som kortet skickar på TX via Bluetooth till en mobil, och det som mobilen skickar kommer fram på kortets RX, i 9600 baud.

Den har fyra Pinnar (VCC, GND, TXD och RXD) där HC-05 har sex: det finns ingen EN eller STATE. Den kan bara vara slav, så den väntar på att en mobil eller en HC-05-master ska ansluta till den; den kan aldrig själv starta en länk. VCC tar 3,6 till 6 V och RXD och TXD går på 3,3 V, så ett 5 V-korts TX går via en spänningsdelare (1 kΩ och 2 kΩ) till RXD.

Den svarar på AT-kommandon när inget är anslutet, utan någon knapp att trycka på. Dess svar har inga radslut: `AT` ger OK, och `AT+NAMEROBOT` byter namn på den och ger OKsetname. Den passar för mobilstyrda projekt där kortet bara väntar på att någon ska ansluta.
