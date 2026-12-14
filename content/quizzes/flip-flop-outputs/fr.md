## title

Bascules mises à 1 et à 0

## summary

Les broches PRE et CLR d’une bascule forcent sa sortie sans aucune horloge. Prédis le résultat.

## question:d-hct74-preset

Sur un 74HCT74, l’entrée PRE (broche 4) est maintenue au niveau bas. Cela force Q (broche 5) au niveau haut. Quelle tension y a-t-il sur Q, avec une charge de 10 kΩ ?

## explain:d-hct74-preset

PRE est une entrée active au niveau bas : la tirer au niveau bas met Q au niveau haut, quels que soient l’horloge et D. Q reste à environ 5 V.

## question:d-ls74-clear

Sur un 74LS74, l’entrée CLR (broche 1) est maintenue au niveau bas. Cela force Q au niveau bas, donc Q̄ (broche 6) passe au niveau haut. Quel courant circule dans une charge de 1 kΩ sur Q̄ ?

## explain:d-ls74-clear

CLR est active au niveau bas : la tirer au niveau bas efface Q, donc Q̄ est au niveau haut. La sortie du 74LS se comporte comme 100 Ω en série avec 5 V : 5 V ÷ 1100 Ω font environ 4,5 mA.

## question:jk-hct112-clear

Sur un 74HCT112, l’entrée CLR (broche 15) est maintenue au niveau bas. Cela force Q au niveau bas, donc Q̄ (broche 6) passe au niveau haut. Quelle tension y a-t-il sur Q̄, avec une charge de 10 kΩ ?

## explain:jk-hct112-clear

CLR est active au niveau bas. Elle efface Q, donc Q̄ est au niveau haut : environ 5 V.

## question:jk-ls112-preset

Sur un 74LS112, l’entrée PRE (broche 4) est maintenue au niveau bas. Cela force Q (broche 5) au niveau haut. Quel courant circule dans une charge de 1 kΩ sur Q ?

## explain:jk-ls112-preset

PRE est active au niveau bas : elle met Q au niveau haut. La sortie du 74LS se comporte comme 100 Ω en série avec 5 V, donc le courant est d’environ 5 V ÷ 1100 Ω, 4,5 mA.
