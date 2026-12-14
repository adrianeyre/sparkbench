<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **HC-06** is een seriële Bluetooth-module, het eenvoudigere neefje van de HC-05. Sluit hem aan op de seriële poort van een board, en wat het board op TX stuurt, gaat via Bluetooth naar een telefoon, en wat de telefoon stuurt, komt aan op RX van het board, op 9600 baud.

Hij heeft vier pinnen (VCC, GND, TXD en RXD) waar de HC-05 er zes heeft: er is geen EN of STATE. Hij kan alleen slave zijn, dus hij wacht tot een telefoon of een HC-05-master met hem verbindt; hij kan zelf nooit een verbinding starten. VCC neemt 3,6 tot 6 V en RXD en TXD werken op 3,3 V, dus TX van een 5 V-board gaat via een spanningsdeler (1 kΩ en 2 kΩ) naar RXD.

Hij beantwoordt AT-opdrachten zolang er niets verbonden is, zonder knop om in te drukken. Zijn antwoorden hebben geen regeleinden: `AT` geeft OK, en `AT+NAMEROBOT` geeft hem een nieuwe naam en antwoordt OKsetname. Hij past bij projecten die je met een telefoon bestuurt, waarbij het board alleen wacht tot er verbinding komt.
