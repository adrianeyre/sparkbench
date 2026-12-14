## title

Une balle sur l’OLED SPI

## summary

Cet OLED a sept broches, pas quatre. Câble-le aux broches SPI de la carte et fais rouler une balle sur l’écran.

## complete

La balle roule. Le SPI utilise un fil d’horloge et un fil de données, plus trois autres : un pour choisir l’écran, un pour dire « ceci est une commande ou un point », et un pour le réinitialiser. Il est plus rapide que l’I2C, mais demande plus de fils.

## step:add-power

La carte a un programme en **C** qui fait rouler une balle. Sélectionne la carte pour le lire.

Ajoute l’**Écran OLED (SPI, 7 broches)**. Relie **GND** à **GND** et **VCC** à **5V**. Puis les cinq fils de signal. **SCK** (l’horloge) va à **D13** et **MOSI** (les données) à **D11**. **CS** va à **D10**, **DC** à **D9** et **RES** à **D8**.

## step:run-it

Appuie sur **Lancer**. La balle roule sur l’écran.

## tip:run-it

Appuie sur **Lancer** et regarde l’OLED.

## hint:needs-oled

Fais glisser un **Écran OLED (SPI, 7 broches)** du tiroir **Composants**.

## hint:oled-not-powered

L’OLED a besoin de **GND** sur **GND** et de **VCC** sur **5V**.

## hint:oled-not-wired

Vérifie les cinq fils de signal : **SCK** à **D13**, **MOSI** à **D11**, **CS** à **D10**, **DC** à **D9** et **RES** à **D8**.

## hint:oled-blank

L’écran n’affiche rien pour l’instant. Vérifie que **SCK** et **MOSI** ne sont pas inversés, puis appuie sur **Lancer**.

## deeper:spi

En SPI, la carte, le maître, envoie des bits sur MOSI, et une impulsion sur SCK dit « lis-en un maintenant ». La sélection de puce, CS, passe au niveau bas pour réveiller seulement cet écran, donc plusieurs composants peuvent partager SCK et MOSI.
