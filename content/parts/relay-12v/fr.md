<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **relais** est un interrupteur commandé par un électroaimant. Celui-ci a une bobine de 12 V : quand environ 12 V sont aux bornes de la bobine, elle attire un bras métallique et l'interrupteur bascule.

C'est une petite boîte avec deux broches de bobine et trois broches d'interrupteur : COM (commun), NO (normalement ouvert) et NC (normalement fermé). COM est relié à NC quand la bobine est éteinte et à NO quand elle est allumée. La bobine demande plus de courant qu'une broche de puce n'en donne, donc pilote-la avec un transistor, avec une diode aux bornes de la bobine pour capter la pointe quand elle s'éteint.

Utilise-le pour qu'un circuit 12 V commute une autre charge, séparée et plus grosse.
