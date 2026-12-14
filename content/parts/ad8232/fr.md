<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **moniteur cardiaque AD8232** est une petite carte rouge qui mesure le signal électrique du cœur, un ECG (électrocardiogramme). Trois électrodes collées sur la peau, reliées à sa prise 3,5 mm, captent quelques millièmes de volt ; la puce AD8232 les amplifie et les filtre pour en faire une courbe sur sa broche OUTPUT.

La courbe montre la forme de chaque battement : une petite onde P, le pic R haut et pointu, puis une onde T arrondie. Lis OUTPUT avec analogRead quelques centaines de fois par seconde, ou regarde-la dans le traceur série. LO+ et LO− passent à l'état haut quand une électrode se décolle, donc un programme peut faire la différence entre une électrode mal fixée et une ligne plate. Mettre SDN à l'état bas l'endort. Il fonctionne en 3,3 V.

Il sert seulement à apprendre, pas à un usage médical.
