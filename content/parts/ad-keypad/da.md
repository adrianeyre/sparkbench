<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **AD-tastatur** lægger 5 knapper på ét analogt ben. En kæde af modstande sidder bag knapperne, så hver knap trækker OUT ned til sin egen spænding.

Når ingen knap er trykket, ligger OUT på forsyningsspændingen, og analogRead giver 1023. Knap 1 trækker den helt ned til ca. 0. De andre knapper giver ca. 145, 330, 505 og 740. Programmet læser OUT og tjekker, hvilket område værdien ligger i.

Hvis to knapper trykkes samtidig, vinder den, der sidder nærmest starten af kæden.

På Værkbænken kan du trykke på en knap under en kørsel for at holde den nede.
