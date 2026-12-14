## title

Que lit chaque entrée au repos ?

## summary

Les claviers et les modules d’entrée tirent un fil d’un côté quand on appuie dessus. Dis ce que chacun lit au repos.

## question:keypad-1x4-rest

Un clavier 1×4 a son fil COM sur −. La touche 1 a une résistance de rappel de 10 kΩ vers une alimentation de 5 V. Aucune touche n’est enfoncée. Quelle est la tension sur K1 ?

## explain:keypad-1x4-rest

Sans touche enfoncée, rien ne relie K1 à −. La résistance de rappel le maintient à 5 V. Une touche enfoncée le tirerait à 0 V.

## question:keypad-4x4-rest

Un clavier 4×4 a la ligne 1 rappelée à 5 V par une résistance de 10 kΩ. La colonne 1 est sur −. Aucune touche n’est enfoncée. Quelle est la tension sur R1 ?

## explain:keypad-4x4-rest

Chaque touche est un interrupteur entre une ligne et une colonne. Sans touche enfoncée, la ligne 1 n’est pas reliée à la colonne 1. La résistance de rappel maintient R1 à 5 V.

## question:keypad-3x4-rest

Un clavier 3×4 a la ligne 2 rappelée à 5 V par une résistance de 10 kΩ. La colonne 3 est sur −. Aucune touche n’est enfoncée. Quelle est la tension sur R2 ?

## explain:keypad-3x4-rest

Une touche relie sa ligne à sa colonne seulement tant qu’elle est enfoncée. Au repos, la résistance de rappel maintient R2 à 5 V. Appuyer sur la touche 6 le tirerait à 0 V.

## question:nav-rest

Un interrupteur 5 directions a COM sur −. Sa broche UP a une résistance de rappel de 10 kΩ vers 5 V. Personne ne le pousse. Quelle est la tension sur UP ?

## explain:nav-rest

Pousser UP relie sa broche à COM, qui est à 0 V. Personne ne pousse, donc la résistance de rappel maintient la broche à 5 V.

## question:joystick-centre

Un module joystick est sur une alimentation de 5 V, avec son manche au milieu. Quelle est la tension sur VRx ?

## explain:joystick-centre

Chaque axe est un potentiomètre dont le manche est sur le curseur. Au milieu, le curseur est à mi-course, donc VRx vaut la moitié de 5 V : 2,5 V.

## question:ad-keypad-rest

Un clavier AD est sur une alimentation de 5 V. Aucun bouton n’est enfoncé. Quelle est la tension sur OUT ?

## explain:ad-keypad-rest

OUT est rappelé à l’alimentation par 2 kΩ. Sans bouton enfoncé, rien ne le tire vers le bas, donc OUT reste à 5 V. Chaque bouton le tirerait à une tension plus basse qui lui est propre.

## question:encoder-rest

Un encodeur rotatif est sur une alimentation de 5 V. Son bouton ne bouge pas. Quelle est la tension sur sa broche CLK ?

## explain:encoder-rest

L’encodeur a une résistance de rappel de 10 kΩ sur CLK. Tant que le bouton ne bouge pas, rien ne tire CLK vers le bas, donc elle lit 5 V.
