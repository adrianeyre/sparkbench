<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **écran OLED** est un petit afficheur sur lequel une carte peut dessiner du texte et des formes. Celui-ci fait 128 pixels de large et 64 de haut. Les pixels OLED font leur propre lumière, donc il n'y a pas de rétroéclairage.

Il a quatre broches : alimentation, masse, SDA et SCL. SDA et SCL sont les deux fils de l'I2C, une façon pour des puces de communiquer sur une paire de fils partagée.

On l'utilise pour afficher des mesures, des menus et du texte d'état venant d'un microcontrôleur.
