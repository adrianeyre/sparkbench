## title

Portes Schmitt et tampons

## summary

Prédis la sortie de portes Schmitt, de tampons et d’un convertisseur de niveau.

## question:not-ls04

Une porte NON 74LS04 sous 5 V a son entrée à l’état bas et alimente une charge de 1 kΩ. À peu près quel courant passe dans la charge ?

## explain:not-ls04

Bas en entrée donne haut en sortie. La sortie 74LS se comporte comme 100 Ω en série avec 5 V, donc le courant est 5 V ÷ 1100 Ω, environ 4,5 mA.

## question:schmitt-hct14

Un inverseur Schmitt 74HCT14 sous 5 V a son entrée à l’état bas. Quelle tension y a-t-il à sa sortie, avec une charge de 10 kΩ ?

## explain:schmitt-hct14

Un inverseur Schmitt inverse toujours son entrée. Bas en entrée donne haut en sortie : environ 5 V.

## question:schmitt-ls14

Un inverseur Schmitt 74LS14 sous 5 V a son entrée à l’état bas et alimente une charge de 1 kΩ. À peu près quel courant passe dans la charge ?

## explain:schmitt-ls14

Bas en entrée donne haut en sortie. Avec les 100 Ω de la sortie 74LS, le courant est d’environ 5 V ÷ 1100 Ω, soit 4,5 mA.

## question:schmitt-cd40106

Un inverseur Schmitt CD40106 sous 5 V a son entrée à l’état bas. Quelle tension y a-t-il à sa sortie, avec une charge de 10 kΩ ?

## explain:schmitt-cd40106

Bas en entrée donne haut en sortie : environ 5 V.

## question:schmitt-nand-hc132

Une porte NON-ET Schmitt 74HC132 sous 5 V a ses deux entrées à l’état bas. Quelle tension y a-t-il à sa sortie, avec une charge de 10 kΩ ?

## explain:schmitt-nand-hc132

NON-ET est haut sauf si les deux entrées sont hautes. Les deux sont basses, donc la sortie est à 5 V.

## question:schmitt-nand-cd4093

Une porte NON-ET Schmitt CD4093 sous 5 V a une entrée haute et une basse. Quelle tension y a-t-il à sa sortie, avec une charge de 10 kΩ ?

## explain:schmitt-nand-cd4093

Une entrée est basse, donc la sortie NON-ET est haute : environ 5 V.

## question:buffer-cd4050

Un tampon CD4050 sous 5 V a son entrée maintenue à l’état haut par un interrupteur. Quelle tension y a-t-il à sa sortie, avec une charge de 10 kΩ ?

## explain:buffer-cd4050

Un tampon copie son entrée, mais avec une sortie forte. Haut en entrée donne haut en sortie : environ 5 V.

## question:buffer-hc4050

Un tampon 74HC4050 sous 5 V a son entrée maintenue à l’état haut par un interrupteur et alimente une charge de 1 kΩ. À peu près quel courant passe dans la charge ?

## explain:buffer-hc4050

Haut en entrée donne haut en sortie. La sortie de ce tampon se comporte comme environ 200 Ω en série avec 5 V, donc la charge est traversée par environ 5 V ÷ 1200 Ω, soit 4,2 mA.

## question:level-shifter-high-side

Un convertisseur de niveau relie un côté 3,3 V et un côté 5 V. Sans rien appuyer, quelle tension y a-t-il sur la broche HV1 du côté 5 V ?

## explain:level-shifter-high-side

Chaque voie a une résistance de rappel des deux côtés. Sans signal qui la tire vers le bas, HV1 reste aux 5 V du côté haut.
