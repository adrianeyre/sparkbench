<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module TEA5767** est une **radio FM** qu'une carte règle en **I2C**, à l'adresse **0x60**. Pour la régler, le programme écrit **5 octets** contenant la fréquence (sous forme de nombre PLL) et des réglages comme la sourdine et le mono ; il n'y a pas de registres à désigner. En relisant 5 octets, il apprend si la radio est calée, le **niveau du signal** (0–15) et si la station est en **stéréo**.

Ici, elle capte quelques stations fictives dans la bande FM, 87,5–108 MHz. Règle-toi près de l'une d'elles et le niveau grimpe ; entre les stations, il n'y a qu'un faible bruit. Une recherche trouve toute seule la station suivante.

Il fonctionne en **3,3 V ou 5 V**, avec son amplificateur pour casque et sa prise d'antenne sur la carte. Il convient aux radios de bureau et aux récepteurs avec un écran et des boutons pour régler.
