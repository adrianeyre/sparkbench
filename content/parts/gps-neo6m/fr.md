<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module GPS NEO-6M** calcule où il se trouve grâce aux signaux des satellites au-dessus de lui. Une fois par seconde, il envoie ce qu'il sait sous forme de lignes de texte appelées phrases NMEA, en série à 9600 bauds : l'heure, la date, la latitude et la longitude, et combien de satellites il voit. Chaque phrase commence par `$` et se termine par une somme de contrôle, par exemple `$GPRMC,093000.00,A,5130.04200,N,…`.

Il est monté sur une petite carte avec une antenne patch carrée beige, qui doit être tournée vers le ciel. Relie son TX au RX de la carte (et son RX au TX de la carte si tu veux lui envoyer des réglages), et relie les masses. Une bibliothèque comme TinyGPS++ en C ou micropyGPS en Python lit les phrases pour toi.

Dans le simulateur, tu choisis où il se trouve avec les Stimulus **Latitude** et **Longitude**, et combien de satellites il voit. Tant que **Position satellite** n'est pas activé (et qu'il en voit au moins trois), il envoie l'heure mais pas la position, comme un vrai module à l'intérieur.

Il convient aux traceurs, aux cartes, aux compteurs de vitesse et aux horloges qui se règlent toutes seules grâce aux satellites.
