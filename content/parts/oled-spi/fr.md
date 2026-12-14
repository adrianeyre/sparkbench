<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cet **écran OLED** est l'écran de 0,96 pouce en 128 par 64, mais il communique en SPI au lieu de l'I2C. Le SPI est plus rapide, donc les animations sont fluides.

Il a sept broches. D0 est l'horloge (SCK) et D1 est l'entrée de données (MOSI). CS choisit l'écran, DC dit si un octet est une commande ou une image, et RES le redémarre.

On l'utilise pour des graphiques et animations rapides.
