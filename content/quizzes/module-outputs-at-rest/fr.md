## title

Sorties de modules au repos

## summary

Chaque module ne détecte rien d’inhabituel. Prédis la tension sur sa broche OUT, ou le courant qu’il laisse passer dans une LED.

## question:flame-at-rest

Un module capteur de flamme est alimenté en 5 V et ne voit aucune flamme. Quelle est la tension sur sa broche OUT ?

## explain:flame-at-rest

Un capteur de flamme ne tire OUT vers le bas que s’il voit une flamme. Au repos, une résistance interne maintient OUT à la tension d’alimentation : 5 V.

## question:line-sensor-over-white

Un capteur de suivi de ligne est alimenté en 5 V et se trouve à 10 cm au-dessus d’une feuille de papier. Quelle est la tension sur sa broche OUT ?

## explain:line-sensor-over-white

Le capteur ne tire OUT vers le bas que s’il est très près d’une surface. À 10 cm, une résistance interne maintient OUT à la tension d’alimentation : 5 V.

## question:knock-at-rest

Un module capteur de choc est alimenté en 5 V et personne ne tape. Quelle est la tension sur sa broche OUT ?

## explain:knock-at-rest

Un capteur de choc tire OUT vers le bas quand il sent un coup. Au repos, une résistance maintient OUT à la tension d’alimentation : 5 V.

## question:reed-module-no-magnet

Un module à interrupteur reed est alimenté en 3,3 V et aucun aimant n’est proche. Quelle est la tension sur sa broche OUT ?

## explain:reed-module-no-magnet

Un aimant tire OUT vers le bas en fermant l’interrupteur reed. Sans aimant, une résistance maintient OUT à la tension d’alimentation : 3,3 V.

## question:heat-switch-cool

Un module interrupteur thermique maintient OUT à l’état bas dans une pièce fraîche. Une résistance de 330 Ω et une LED rouge vont de l’alimentation 5 V à OUT. La LED chute d’environ 1,8 V. Quel courant circule ?

## explain:heat-switch-cool

Dans une pièce fraîche, l’interrupteur du module relie OUT à la masse, donc le courant a un chemin de retour. La résistance a 5 − 1,8 = 3,2 V à ses bornes. 3,2 V ÷ 330 Ω font environ 9,7 mA.

## question:gas-in-clean-air

Un module capteur de gaz maintient OUT à l’état bas dans un air propre. Une résistance de 470 Ω et une LED rouge vont de l’alimentation 9 V à OUT. La LED chute d’environ 1,8 V. Quel courant circule ?

## explain:gas-in-clean-air

Dans un air propre, l’interrupteur du module relie OUT à la masse. La résistance a 9 − 1,8 = 7,2 V à ses bornes. 7,2 V ÷ 470 Ω font environ 15 mA.

## question:water-module-dry

Un module capteur d’eau maintient OUT à l’état bas tant que ses plots sont secs. Une résistance de 1 kΩ et une LED rouge vont de l’alimentation 5 V à OUT. La LED chute d’environ 1,8 V. Quel courant circule ?

## explain:water-module-dry

Tant que les plots sont secs, l’interrupteur du module relie OUT à la masse. La résistance a 5 − 1,8 = 3,2 V à ses bornes. 3,2 V ÷ 1000 Ω font 3,2 mA.

## question:voltage-module-on-nine

Un module capteur de tension mesure une pile de 9 V. Il divise la tension par 5. Quelle est la tension sur sa broche S ?

## explain:voltage-module-on-nine

Les deux résistances du module se partagent la tension de la pile dans un rapport de 4 pour 1. La broche S reçoit un cinquième de 9 V : 1,8 V.
