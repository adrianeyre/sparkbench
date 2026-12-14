<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**HC-05** è un modulo seriale Bluetooth. Il testo che una scheda invia al suo pin RXD esce dal pin TXD del modulo con cui è accoppiato, e viceversa, a 9600 baud. Per la scheda è solo una porta seriale.

Due HC-05 si accoppiano quando hanno lo stesso nome di accoppiamento e uno è master mentre l'altro è slave. Attiva **Telefono simulato** nelle Impostazioni di uno slave e si accoppia con un telefono finto. Puoi leggere e scrivere il testo di quel telefono nel Monitor di rete. Il pin STATE è HIGH mentre è accoppiato.

Tieni EN HIGH mentre si accende e parte invece in modalità comandi AT a 38400 baud. Allora risponde a comandi come `AT`, `AT+NAME?` e `AT+ROLE=1`, che cambiano il suo nome e il suo ruolo. La scheda accetta da 3,6 V a 6 V su VCC, ma RXD è un ingresso a 3,3 V. Da una scheda a 5 V, porta RXD attraverso un partitore (1 kΩ e 2 kΩ).
