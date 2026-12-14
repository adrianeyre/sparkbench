<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-06** er en seriell Bluetooth-modul, den enklere fetteren til HC-05. Koble den til den serielle porten på et kort, så går det kortet sender på TX over Bluetooth til en telefon, og det telefonen sender kommer fram på kortets RX, på 9600 baud.

Den har fire pinner (VCC, GND, TXD og RXD) der HC-05 har seks: det er ingen EN eller STATE. Den kan bare være slave, så den venter på at en telefon eller en HC-05-master skal koble seg til den; den kan aldri starte en kobling selv. VCC tåler 3,6 til 6 V, og RXD og TXD jobber på 3,3 V, så TX fra et 5 V-kort går gjennom en spenningsdeler (1 kΩ og 2 kΩ) til RXD.

Den svarer på AT-kommandoer når ingenting er koblet til, uten noen knapp å trykke på. Svarene har ingen linjeskift: `AT` gir OK, og `AT+NAMEROBOT` gir den nytt navn og svarer OKsetname. Den passer til prosjekter som styres fra telefonen, der kortet bare venter på å bli koblet til.
