## title

Puces de portes sous 5 V

## summary

Calcule la sortie de chaque puce de porte semblable, à partir de ses entrées.

## question:and-hct08

Une porte ET 74HCT08 sous 5 V a ses deux entrées au niveau haut. Quelle tension y a-t-il sur sa sortie, avec une charge de 10 kΩ ?

## explain:and-hct08

ET est au niveau haut quand les deux entrées sont au niveau haut. C’est le cas, donc la sortie est au niveau haut : environ 5 V.

## question:and-ls08

Une porte ET 74LS08 sous 5 V a ses deux entrées au niveau haut et pilote une résistance de 1 kΩ. Quel courant environ circule dans la résistance ?

## explain:and-ls08

La sortie est au niveau haut. La sortie du 74LS est plus faible que celle d’un 74HCT : elle se comporte comme environ 100 Ω en série avec 5 V. Le courant est d’environ 5 V ÷ (1000 + 100) Ω, soit 4,5 mA.

## question:or-hct32

Une porte OU 74HCT32 sous 5 V a une entrée au niveau haut et une au niveau bas. Quelle tension y a-t-il sur sa sortie, avec une charge de 10 kΩ ?

## explain:or-hct32

OU est au niveau haut quand une entrée quelconque est au niveau haut. Il y en a une, donc la sortie est d’environ 5 V.

## question:or-ls32

Une porte OU 74LS32 sous 5 V a ses deux entrées au niveau haut. Quelle est la tension sur sa sortie, avec une charge de 10 kΩ ?

## explain:or-ls32

OU est au niveau haut quand une entrée quelconque est au niveau haut. Les deux le sont, donc la sortie est d’environ 5 V.

## question:nand-hct00

Une porte NON-ET 74HCT00 sous 5 V a ses deux entrées au niveau bas. Quelle tension y a-t-il sur sa sortie, avec une charge de 10 kΩ ?

## explain:nand-hct00

NON-ET n’est au niveau bas que quand les deux entrées sont au niveau haut. Ici les deux sont au niveau bas, donc elle est au niveau haut : 5 V.

## question:nand-ls00

Une porte NON-ET 74LS00 sous 5 V a une entrée au niveau haut et une au niveau bas. Elle pilote une résistance de 1 kΩ. Quel courant environ y circule ?

## explain:nand-ls00

Une entrée est au niveau bas, donc la sortie NON-ET est au niveau haut. La sortie du 74LS se comporte comme 100 Ω en série avec 5 V, donc le courant est 5 V ÷ 1100 Ω, environ 4,5 mA.

## question:xor-hct86

Une porte OU exclusif 74HCT86 sous 5 V a ses entrées différentes. Quelle tension y a-t-il sur sa sortie, avec une charge de 10 kΩ ?

## explain:xor-hct86

OU exclusif est au niveau haut quand les entrées diffèrent. C’est le cas, donc la sortie est d’environ 5 V.

## question:nor-hct02

Une porte NON-OU 74HCT02 sous 5 V a ses deux entrées au niveau bas. Quelle tension y a-t-il sur sa sortie (broche 1), avec une charge de 10 kΩ ?

## explain:nor-hct02

NON-OU n’est au niveau haut que quand les deux entrées sont au niveau bas. C’est le cas, donc la sortie est d’environ 5 V. Sur le 74HCT02, la sortie est la broche 1 et les entrées sont les broches 2 et 3.

## question:not-hct04

Une porte NON 74HCT04 sous 5 V a son entrée au niveau bas. Quel courant circule dans une charge de 1 kΩ sur sa sortie ?

## explain:not-hct04

Entrée basse donne sortie haute, environ 5 V. La charge porte environ 5 V ÷ 1000 Ω, 5 mA, un peu moins à cause de la résistance propre de la porte.
