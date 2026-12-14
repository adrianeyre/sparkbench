<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **TCS3200** est un capteur de couleur qui répond par un signal carré sur sa broche OUT. Plus la lumière qui passe par le filtre choisi est vive, plus la fréquence est haute. Une carte la mesure avec `pulseIn`, et tu peux la regarder sur un oscilloscope.

Les broches S2 et S3 choisissent le filtre : toutes deux à l'état bas pour le rouge, bas et haut pour le bleu, haut et bas pour le clair (sans filtre), toutes deux à l'état haut pour le vert. Les broches S0 et S1 règlent l'échelle de la fréquence : toutes deux à l'état bas coupent la sortie, puis 2 %, 20 % ou 100 % de la vitesse maximale. OE à l'état bas active la sortie.

Il se trouve sur une carte carrée avec la puce du capteur au milieu et quatre LED blanches autour, qui éclairent ce qui est devant. Il convient aux machines de tri par couleur et aux suiveurs de ligne qui distinguent les couleurs.
