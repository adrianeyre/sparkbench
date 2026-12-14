<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **capteur réflectif** contient une LED infrarouge et un phototransistor côte à côte dans un bloc noir, tous deux tournés dans la même direction. La lumière de la LED n'atteint le transistor qu'en rebondissant sur quelque chose devant lui. Une surface blanche à quelques millimètres renvoie beaucoup de lumière ; une surface noire, ou lointaine, en renvoie très peu.

Il a quatre broches : l'anode (A) et la cathode (K) de la LED, et le collecteur (C) et l'émetteur (E) du transistor. Il n'a aucune résistance intégrée. Mets une résistance en série avec la LED (environ 220 Ω sous 5 V), et une résistance de rappel de l'alimentation vers le collecteur. La tension du collecteur est alors basse sur une surface blanche et haute sur une noire. Il fonctionne le mieux à environ 2 à 3 mm de la surface.

C'est le capteur qu'on trouve dans la plupart des modules de suivi de ligne, et on s'en sert pour suivre une ligne, compter des marques sur une roue et repérer du papier dans une imprimante.
