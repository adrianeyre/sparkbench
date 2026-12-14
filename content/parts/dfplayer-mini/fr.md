<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **DFPlayer Mini** est un minuscule lecteur MP3. Il joue des pistes numérotées depuis une carte microSD et a un amplificateur de 3 W intégré, donc un petit haut-parleur se branche directement entre SPK_1 et SPK_2. Une carte le commande en série à 9600 bauds, avec des commandes de 10 octets comme « joue la piste 3 » ou « volume 20 ». Le lecteur répond, par exemple quand une piste se termine. BUSY est à LOW pendant qu'une piste joue.

Ici, la carte contient les mélodies de l'appli sous forme de pistes 1, 2, 3 et ainsi de suite, et elles sont jouées comme des notes en signal carré dans le haut-parleur. Décoche **Carte microSD insérée** dans ses Réglages pour voir ce que fait un Programme quand la carte manque. IO_1 et IO_2 sautent à la piste précédente et à la suivante quand tu les relies brièvement à GND.

Il fonctionne de 3,2 V à 5 V. Avec une carte en 5 V, mets une résistance de 1 kΩ sur la ligne entre le TX de la carte et le RX du lecteur. Sans elle, le lecteur peut capter du bruit de la carte, que tu entends comme un souffle.
