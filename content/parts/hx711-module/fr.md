<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **HX711** est un amplificateur et convertisseur fait pour les cellules de charge. La sortie d'une cellule de charge est minuscule, environ un millième de son alimentation à pleine charge, donc le HX711 l'amplifie 128 fois et la transforme en nombre de 24 bits.

Il parle à une carte sur deux fils à lui, pas en I2C : la carte envoie des impulsions sur **SCK** et lit chaque bit sur **DT**. La voie A (A+ et A−) lit avec un gain de 128 ou 64, la voie B (B+ et B−) à 32. Il fait 10 mesures par seconde. **E+** et **E−** alimentent le pont de la cellule de charge.

C'est le cœur des balances de cuisine, des pèse-bagages et des balances de ruche.
