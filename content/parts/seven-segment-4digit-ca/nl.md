<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **4-cijferig 7-segmentdisplay** heeft vier cijfers in één blok, op maar 12 pinnen. Bij deze versie met gemeenschappelijke anode heeft elk cijfer een eigen gemeenschappelijke pin (D1 tot D4), verbonden met de anodes van zijn acht leds. De segmentpinnen (a tot g en dp) worden gedeeld door alle vier de cijfers.

Dat is het verschil met de versie met gemeenschappelijke kathode: hier kies je een cijfer door zijn pin **hoog** te maken, en een segment brandt als zijn pin **laag** wordt gemaakt. Een programma dat voor de ene geschreven is, laat op de andere niet het goede zien totdat de niveaus omgedraaid zijn.

Om vier verschillende cijfers te tonen, gebruik je **multiplexen**: kies één cijfer, zet zijn segmenten, wacht een paar milliseconden en ga dan verder. Als dat snel genoeg gaat, mengt je oog ze tot een rustig getal. Zet een weerstand op elke segmentpin.

Het wordt gebruikt voor klokken, timers en tellers.
