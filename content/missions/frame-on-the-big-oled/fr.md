## title

Un cadre sur le grand OLED

## summary

L’OLED de 1,3 pouce ressemble aux petits, mais il a une puce différente à l’intérieur. Branche-le et dessine un cadre, un cercle et une étiquette.

## complete

L’image est bien au milieu. L’écran a une puce SH1106, donc le Programme utilise la bibliothèque SH1106. L’ancienne bibliothèque dessinerait la même image un peu décalée sur un côté.

## step:add-oled

La carte a un Programme en **C** qui dessine un cadre et un cercle. Sélectionne la carte pour le lire.

Ajoute l’**Écran OLED 1,3" (SH1106)**. Relie **GND** à **GND**, **VCC** à **5V**, **SDA** à **A4** et **SCL** à **A5**.

## step:run-it

Appuie sur **Lancer**. Le cadre épouse l’écran, avec le cercle et le mot **SH1106** au milieu.

## tip:run-it

Appuie sur **Lancer** et regarde l’OLED.

## hint:needs-oled

Fais glisser un **Écran OLED 1,3" (SH1106)** du tiroir **Composants**.

## hint:oled-not-wired

L’OLED a besoin de quatre fils : **GND** à **GND**, **VCC** à **5V**, **SDA** à **A4** et **SCL** à **A5**.

## hint:oled-blank

L’écran n’affiche pas encore l’étiquette. Vérifie que **SDA** et **SCL** ne sont pas inversés, puis appuie sur **Lancer**.

## deeper:chips

La puce SSD1306 a 128 colonnes de mémoire. La SH1106 en a 132, et l’écran affiche les 128 du milieu. Un Programme pour la mauvaise puce commence deux colonnes trop tôt, donc l’image se décale. C’est pourquoi le Programme nomme sa puce.
