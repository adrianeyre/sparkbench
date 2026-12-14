<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cet **écran OLED** mesure 1,3 pouce, un peu plus que le 0,96 pouce habituel. Il a 128 par 64 pixels et communique en I2C.

Sa puce est la SH1106, pas la SSD1306. La SH1106 a 132 colonnes de mémoire et affiche les colonnes 2 à 129. Si tu utilises un pilote pour la SSD1306, l'image se décale de deux pixels et laisse une bande sur le bord. Utilise plutôt le pilote SH1106.

On l'utilise pour du texte et des icônes plus grands.
