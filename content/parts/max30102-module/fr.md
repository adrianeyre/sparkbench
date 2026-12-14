<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MAX30102** envoie de la lumière rouge et infrarouge dans le bout d'un doigt et mesure combien en revient. Chaque battement de cœur pousse un peu plus de sang dans le doigt, qui absorbe un peu plus de lumière, donc la mesure baisse au rythme de ton pouls.

Il parle à une carte en I2C à l'adresse 0x57 et garde ses mesures dans une file de 32 échantillons. Un programme trouve le battement dans les mesures infrarouges, et compare le rouge à l'infrarouge pour estimer la SpO₂, la quantité d'oxygène que porte le sang.

On l'utilise dans les oxymètres de pouls, les cardiofréquencemètres et les objets de fitness. Un doigt simulé ne remplace jamais un vrai appareil médical.
