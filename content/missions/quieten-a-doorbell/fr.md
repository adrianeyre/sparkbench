## title

Atténuer une sonnette

## summary

Place un condensateur de sécurité X2 aux bornes du côté 12 V d’un transformateur de sonnette.

## complete

Le condensateur X2 se place aux bornes du côté 12 V du transformateur. Il ne laisse passer que quelques milliampères, donc la sonnette ne change pas. Les vrais absorbent le bruit électrique. Ne travaille jamais sur le vrai secteur: ceci est une simulation.

## step:add-the-capacitor

Ajoute un **condensateur de sécurité X2** sur la plaque d’essai. Relie une patte au S1 du transformateur et l’autre patte à son S2. Règle sa capacité sur 1 µF.

## step:run-it

Appuie sur **Lancer**. La sonnette s’enclenche comme avant. Un petit courant traverse aussi le condensateur.

## tip:add-the-capacitor

Relie le transformateur à un trou de la même colonne que chaque patte du condensateur.

## tip:run-it

Appuie sur Lancer et laisse tourner.

## hint:no-capacitor

Ajoute un condensateur de sécurité X2 sur la plaque d’essai et règle-le sur 1 µF.

## hint:across-secondary

Relie une patte au S1 du transformateur et l’autre patte à son S2.

## hint:bell-silent

La bobine ne prend pas de courant. Le circuit est-il en marche?

## hint:capacitor-idle

Le condensateur ne porte pas encore de courant. Vérifie ses Fils, puis lance.

## deeper:x2-rating

Les condensateurs X2 sont conçus pour défaillir en toute sécurité sur le secteur: s’il claque, il s’ouvre au lieu de prendre feu. Ils sont prévus pour 275 V alternatifs. Ici, il est sous 12 V, où un condensateur de 1 µF laisse passer environ 4 mA, parce que le courant vaut 2π fois la fréquence, fois la capacité, fois la tension.
