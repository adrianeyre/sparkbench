<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **compteur Geiger** compte les rayonnements ionisants. Son long tube de Geiger–Müller en verre est rempli de gaz sous 400 V : chaque particule qui le traverse crée une minuscule avalanche de courant, que la carte transforme en un clic sur son buzzer, un clignement de sa LED et une impulsion sur sa sortie.

Son connecteur à trois broches a GND, 5V et VIN. Malgré son nom, VIN est la sortie : tirée vers le haut, elle passe à l'état bas pendant environ 100 µs à chaque coup. Relie-la à une broche de la carte et compte les fronts descendants avec une interruption. Les coups arrivent au hasard : environ 151,5 par minute pour chaque µSv/h, donc la radioactivité naturelle (environ 0,1 µSv/h) donne à peu près 15 coups par minute.

Règle le **Niveau de radiation** en µSv/h pendant une exécution.
