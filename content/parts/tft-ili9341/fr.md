<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cet **écran tactile couleur** fait 2,4 pouces, avec 240 par 320 pixels. L'écran communique en SPI, comme le plus petit TFT.

Dessus se trouve un panneau tactile transparent avec sa propre puce, la XPT2046, sur ses propres broches : T_CLK, T_CS, T_DIN, T_DO et T_IRQ. Quand tu appuies, la puce mesure où. T_IRQ passe à l'état bas tant qu'on appuie. Dans Sparkbench, clique sur l'écran pendant une exécution pour le toucher.

On l'utilise pour des boutons, des graphiques et des tableaux de bord en couleur.
