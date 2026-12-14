<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module TP4056** charge un élément Li-ion à partir de 5 V. Relie le 5 V à IN+ et IN−, et l'élément à B+ et B−.

D'abord, il charge avec un courant stable, fixé par la résistance de programmation. Quand l'élément atteint 4,2 V, il maintient 4,2 V et le courant baisse lentement. Quand le courant est faible, il s'arrête. Le voyant rouge veut dire en charge et le voyant bleu veut dire chargé.

OUT+ et OUT− sont reliés à l'élément, donc un projet peut fonctionner dessus. Si l'élément est presque vide, le module coupe OUT− pour le protéger. Pendant une exécution, l'élément se charge, alors sa tension monte.
