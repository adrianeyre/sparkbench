<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HM-10** är en seriell modul för Bluetooth Low Energy (BLE, eller Bluetooth 4.0). Som HC-05 skickar den vidare ett korts serieport i 9600 baud till en mobil, eller till en annan HM-10, men den använder den nyare strömsnåla sortens Bluetooth, som mobiler pratar med via appar och som drar mycket mindre ström.

Eftersom BLE är en annan sorts radio kan en HM-10 inte ansluta till en HC-05 eller en HC-06. Den har sex Pinnar: STATE (HÖG medan den är ansluten), VCC, GND, TXD, RXD och BRK. Att dra BRK LÅG bryter länken. VCC tar 3,6 till 6 V och RXD och TXD är 3,3 V, så ett 5 V-korts TX behöver en spänningsdelare.

Den svarar på AT-kommandon medan inget är anslutet: `AT+NAME?` ger OK+NAME: och dess namn, och `AT+ROLE1` gör den till en central (master) som ansluter till en annan HM-10 med samma namn. Den passar för mobilappar och batteriprojekt.
