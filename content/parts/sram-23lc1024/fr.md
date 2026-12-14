<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **23LC1024** est une puce mémoire : 1 Mbit de RAM statique, c'est-à-dire 131072 octets. Une carte y range des octets et les relit en SPI. Comme toute RAM, elle oublie tout quand le courant est coupé.

C'est une puce à 8 broches qui fonctionne de 2,5 V à 5,5 V. CS, SCK, SI et SO sont ses broches SPI. **HOLD** doit être relié à HIGH, sinon la puce se met en pause et ignore l'horloge. Pour écrire, mets CS à LOW et envoie 0x02, une adresse sur trois octets, puis les données. Pour lire, envoie 0x03 et l'adresse, puis continue à donner des coups d'horloge pour récupérer les octets. Dans son mode séquentiel habituel, l'adresse avance toute seule, donc un long bloc d'octets passe en un seul message.

Elle donne à une petite carte bien plus de mémoire qu'elle n'en a à l'intérieur, pour des échantillons de son, des images d'écran en mémoire ou un journal de mesures.
