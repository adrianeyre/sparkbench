<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **moteur pas à pas NEMA 17** est un puissant moteur pas à pas bipolaire, du genre qui déplace les axes des imprimantes 3D. Il fait 200 pas par tour, de 1,8° chacun, et tient fermement sa position à l'arrêt.

Il a deux bobines, A et B, avec deux fils chacune. Un pilote comme l'A4988 envoie le courant dans chaque bobine dans un sens, puis dans l'autre. Si tu inverses les bouts d'une bobine, il tourne dans l'autre sens ; si tu mélanges des fils de bobines différentes, il tremble.

On l'utilise partout où quelque chose doit se déplacer d'une distance exacte : imprimantes, traceurs, rails de caméra et bras de robot.
