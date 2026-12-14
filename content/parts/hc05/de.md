<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **HC-05** ist ein serielles Bluetooth-Modul. Text, den eine Platine in seinen RXD-Pin schickt, kommt aus dem TXD-Pin des gekoppelten Moduls heraus, und umgekehrt, mit 9600 Baud. Für die Platine ist er einfach eine serielle Schnittstelle.

Zwei HC-05 koppeln sich, wenn sie denselben Kopplungsnamen haben und einer Master und der andere Slave ist. Schalte in den Einstellungen eines Slaves **Simuliertes Handy** ein, dann koppelt er sich stattdessen mit einem Schein-Telefon. Den Text dieses Telefons kannst du im Netzwerkmonitor lesen und eintippen. Der STATE-Pin ist HIGH, solange er gekoppelt ist.

Halte EN beim Einschalten auf HIGH, dann startet er stattdessen im AT-Befehlsmodus mit 38400 Baud. Dann antwortet er auf Befehle wie `AT`, `AT+NAME?` und `AT+ROLE=1`, die seinen Namen und seine Rolle ändern. Die Platine nimmt 3,6 V bis 6 V an VCC, aber RXD ist ein 3,3-V-Eingang. Führe RXD bei einer 5-V-Platine über einen Spannungsteiler (1 kΩ und 2 kΩ).
