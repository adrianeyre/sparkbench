<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **LM317** est un régulateur que tu peux régler. Il garde 1,25 V entre ses pattes OUT et ADJ. Deux résistances fixent la tension que tu obtiens.

Mets R1, environ 240 Ω, entre OUT et ADJ. Mets R2 entre ADJ et la masse. OUT vaut alors 1,25 V fois (1 + R2 / R1). Avec R2 à 720 Ω, tu obtiens 5 V.

L'entrée doit être environ 2 V plus haute que la sortie. Sinon, la sortie baisse. La puce limite aussi son courant à environ 2 A. Si elle devient trop chaude, elle se bride jusqu'à ce qu'elle refroidisse.

Ses pattes sont ADJ, OUT et IN, ce qui n'est pas l'ordre d'un 7805. Tu t'en serviras pour une alimentation de laboratoire que tu peux monter et baisser.
