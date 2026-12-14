<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cet **écran OLED** est une fine bande de 128 pixels de large et 32 de haut. Les pixels OLED font leur propre lumière, donc il n'y a pas de rétroéclairage.

Il communique en I2C, sur les deux fils SDA et SCL, à l'adresse 0x3C. Il utilise la même puce que le plus grand OLED, la SSD1306, donc le même code y dessine.

On l'utilise pour une fine ligne d'état dans les petits montages.
