<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **AD-tastatur** legger 5 knapper på én analog pinne. En kjede med motstander ligger bak knappene, så hver knapp trekker OUT ned til sin egen spenning.

Når ingen knapp er trykket, ligger OUT på forsyningsspenningen og analogRead gir 1023. Knapp 1 trekker den helt ned til omtrent 0. De andre knappene gir omtrent 145, 330, 505 og 740. Programmet leser OUT og sjekker hvilket område avlesningen havner i.

Hvis to knapper trykkes samtidig, vinner den som er nærmest starten av kjeden.

På benken kan du trykke på en knapp under en kjøring for å holde den nede.
