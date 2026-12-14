<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **afficheur de tableau numérique** montre les volts et les ampères en même temps : les volts sur la ligne du haut en rouge, les ampères sur la ligne du bas en bleu. Il mesure jusqu'à 100 V et 10 A.

Il a besoin de sa propre alimentation : de 4,5 à 30 V sur VCC, avec GND relié au négatif de l'alimentation. V+ va à la tension que tu veux mesurer. Pour le courant, le négatif de la charge va à LOAD : le courant traverse un minuscule shunt à l'intérieur jusqu'à GND, et l'appareil mesure la petite tension à ses bornes.

Il fait une nouvelle mesure environ trois fois par seconde.

Il sert à montrer en même temps la tension et le courant d'une alimentation.
