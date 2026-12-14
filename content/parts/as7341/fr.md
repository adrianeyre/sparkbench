<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AS7341** est un capteur de couleur spectral. Au lieu de juste rouge, vert et bleu, il découpe la lumière en huit bandes de couleur étroites, du violet (415 nm) au rouge profond (680 nm), et mesure aussi la lumière claire et le proche infrarouge : onze canaux en tout. Il lit la couleur de ce qui est devant lui.

La carte a sept broches : VIN, 3Vo, GND, SCL, SDA, INT et GPIO. Son régulateur lui permet de fonctionner en 3,3 V ou en 5 V, et il répond à l'adresse I2C 0x39. La puce a six convertisseurs, donc une carte lit d'abord F1 à F4, puis F5 à F8, en les commutant à l'intérieur de la puce.

Il convient pour assortir des couleurs, vérifier des lampes pour plantes et faire des spectromètres simples.
