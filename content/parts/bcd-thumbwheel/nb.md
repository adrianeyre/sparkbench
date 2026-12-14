<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **BCD-tommehjulsbryter** viser et siffer fra 0 til 9. Klikk på + eller − for å endre det. De fire pinnene gir sifferet som et binærtall: pinne 1, pinne 2, pinne 4 og pinne 8.

Hver bit som er på, kobler pinnen sin til fellespinnen C. Koble C til GND og bruk INPUT_PULLUP, så leses en bit som er på, som LOW.

Legg sammen verdiene til pinnene som leses som LOW, så får du sifferet. For 6 leses pinne 2 og 4 som LOW.
