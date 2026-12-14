<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **relais 3 V** est un interrupteur commandé par un électroaimant. Quand du courant passe dans sa bobine, l'aimant attire les contacts. Celui-ci est conçu pour que sa bobine fonctionne en 3 V.

Il a deux broches de bobine et des contacts d'interrupteur : commun, normalement ouvert et normalement fermé. Une broche de carte ne peut en général pas fournir assez de courant, donc pilote la bobine avec un transistor et mets une diode à ses bornes pour te protéger des pointes de tension.

Il permet à des cartes en 3,3 V de commuter de plus grosses charges.
