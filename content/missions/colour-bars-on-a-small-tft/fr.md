## title

Barres de couleur sur un petit TFT

## summary

Le TFT de 1,8 pouce affiche de la couleur. Câble-le et dessine trois barres : rouge, verte et bleue.

## complete

Trois barres de couleur. Chaque point reçoit 16 bits : cinq pour le rouge, six pour le vert et cinq pour le bleu. N'importe quel petit TFT avec ce câblage fait le même travail, et seule la bibliothèque du Programme change.

## step:add-power

La carte a un Programme en **C** qui dessine les barres. Sélectionne la carte pour le lire.

Ajoute le **TFT 1,8"**. Tous les TFT du tiroir **Composants** ont ces mêmes broches, mais utilise celui-ci. Relie **GND** à **GND**. Relie **VCC** et **LED** (le rétroéclairage) à **5V**. Ensuite, les cinq fils de signal. **SCK** va sur **D13** et **MOSI** sur **D11**. **CS** va sur **D10**, **DC** sur **D9** et **RESET** sur **D8**.

## step:run-it

Appuie sur **Lancer**. Trois barres de couleur apparaissent : rouge, verte et bleue.

## tip:run-it

Appuie sur **Lancer** et regarde le TFT.

## hint:needs-tft

Fais glisser un **TFT 1,8"** du tiroir **Composants**.

## hint:tft-not-powered

Le TFT a besoin de **GND** sur **GND**, et de **VCC** et **LED** tous deux sur **5V**.

## hint:tft-not-wired

Vérifie les cinq fils de signal : **SCK** sur **D13**, **MOSI** sur **D11**, **CS** sur **D10**, **DC** sur **D9** et **RESET** sur **D8**.

## hint:tft-blank

L'écran n'affiche pas encore de barres. Vérifie que **SCK** et **MOSI** ne sont pas inversés, puis appuie sur **Lancer**.

## deeper:rgb565

Un point de couleur fait 16 bits : 5 pour le rouge, 6 pour le vert et 5 pour le bleu. Le vert reçoit le bit en plus parce que nos yeux distinguent mieux les verts. Cela donne 65 536 couleurs.
