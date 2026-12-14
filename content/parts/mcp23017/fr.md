<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MCP23017** ajoute seize broches en I2C, en deux ports de huit : **GPA0**–**GPA7** et **GPB0**–**GPB7**. Chaque broche peut être une entrée ou une sortie, et chaque entrée peut activer une faible résistance de rappel, donc un bouton vers la masse n'a besoin de rien d'autre.

Les sorties travaillent dans les deux sens et peuvent allumer une LED de l'un ou l'autre côté. **INTA** et **INTB** préviennent la carte quand une entrée change, et retiennent quelle broche a changé et à quoi ressemblait le port à ce moment-là.

**A0**, **A1** et **A2** fixent son adresse de 0x20 à 0x27. **RESET** doit rester à HIGH, sinon la puce reste en reset et ne répond à rien. Il fonctionne de 1,8 V à 5,5 V.

On l'utilise pour de grands panneaux de boutons, des rangées de LED et tout ce qui demande plus de broches qu'une carte n'en a.
