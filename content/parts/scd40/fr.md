<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **SCD40** est un minuscule capteur de CO₂ qui mesure le vrai dioxyde de carbone avec du son : une impulsion de lumière réchauffe le CO₂ dans sa chambre et un tout petit micro l'entend (mesure photoacoustique). Il mesure aussi la température et l'humidité, et lit de 400 à 2000 ppm.

Il est monté sur une petite carte avec VIN, GND, SCL et SDA et parle en I2C à l'adresse 0x62, chaque mot étant suivi d'un octet de contrôle. Lance la mesure périodique et il donne une nouvelle mesure toutes les 5 secondes ; demande si les données sont prêtes avant de les lire.

Il convient aux petits moniteurs de CO₂ pour les chambres et les salles de classe.
