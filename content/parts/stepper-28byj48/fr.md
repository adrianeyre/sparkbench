<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **moteur pas à pas à réducteur 28BYJ-48** tourne d'un petit pas à la fois, donc tu peux amener son axe à un angle exact. Un réducteur à l'intérieur fait environ 2048 pas pour un tour de l'axe.

Il a cinq fils. Le rouge est le commun et va au 5 V ; les quatre autres sont ses phases. Une carte pilote comme l'ULN2003 relie une phase à la fois à la masse. Commute-les dans le bon ordre et l'axe avance pas à pas ; dans le mauvais ordre il ne fait que trembler, et s'il va trop vite il saute des pas.

On l'utilise souvent pour des mouvements lents et exacts : une aiguille, une vanne, un petit plateau tournant.
