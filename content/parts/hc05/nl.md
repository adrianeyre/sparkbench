<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **HC-05** is een Bluetooth-seriële module. Tekst die een bord op zijn RXD-pin stuurt, komt uit de TXD-pin van de module waarmee hij gekoppeld is, en andersom, op 9600 baud. Voor het bord is het gewoon een seriële poort.

Twee HC-05's koppelen als ze dezelfde koppelnaam hebben en de één master is terwijl de ander slave is. Zet **Nep-telefoon** aan in de Instellingen van een slave en hij koppelt met een nagebootste telefoon. Je kunt de tekst van die telefoon lezen en typen in de Netwerkmonitor. De STATE-pin is HIGH zolang hij gekoppeld is.

Houd EN HIGH als hij opstart en hij begint in plaats daarvan in AT-commandomodus op 38400 baud. Dan antwoordt hij op commando's als `AT`, `AT+NAME?` en `AT+ROLE=1`, die zijn naam en rol veranderen. Het bord neemt 3,6 V tot 6 V op VCC, maar RXD is een ingang van 3,3 V. Voer RXD vanaf een bord van 5 V via een spanningsdeler (1 kΩ en 2 kΩ).
