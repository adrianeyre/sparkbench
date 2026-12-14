<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **écran TFT** montre toutes les couleurs. Celui-ci fait 1,8 pouce, avec 128 par 160 pixels.

Il communique en SPI. CS le choisit, A0 (aussi appelé DC) dit commande ou données, et RESET le redémarre. La broche LED allume le rétroéclairage ; sans elle l'écran reste sombre.

Chaque pixel est une couleur de 16 bits appelée RGB565 : 5 bits de rouge, 6 de vert et 5 de bleu. Certains écrans échangent le rouge et le bleu, ce qui explique pourquoi la bibliothèque demande quelle couleur d'onglet a ton écran.

On l'utilise pour des icônes en couleur, des cadrans et de petites images.
