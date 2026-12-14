<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module micro MAX9814** est un micro avec contrôle automatique de gain (CAG) : il baisse son propre gain pour les sons forts et le monte pour les sons faibles, donc la sortie garde à peu près la même taille. C'est bien pour enregistrer des voix, mais pas pour distinguer le fort du faible.

Ses broches sont AR, OUT, GAIN, VDD (2,7–5,5 V) et GND. OUT reste au repos à 1,25 V et oscille au plus d'environ 1 V de chaque côté. GAIN règle le gain maximal : en l'air 60 dB, à GND 50 dB, à VDD 40 dB. AR règle la vitesse à laquelle le gain change ; laisse-la en l'air.

Règle le **Niveau sonore** (dB) et la **Hauteur du son** pendant une exécution ; lis OUT sur une broche analogique comme pour le MAX4466.
