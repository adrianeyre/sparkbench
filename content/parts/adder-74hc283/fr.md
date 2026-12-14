<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC283** additionne deux nombres de 4 bits. Mets l'un sur A0 à A3 et l'autre sur B0 à B3.

La somme sort sur S0 à S3, en binaire. Si la somme dépasse 15, COUT passe à l'état haut. C'est la retenue, qui vaut 16.

CIN ajoute un de plus. Relie le COUT d'une puce au CIN de la suivante pour additionner de plus grands nombres.

Il fonctionne de 2 V à 6 V. Relie CIN au − si tu ne t'en sers pas.
