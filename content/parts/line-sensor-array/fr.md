<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **barrette de 5 capteurs de ligne** est une carte avec cinq capteurs réfléchissants alignés le long de son bord avant, tous tournés vers le bas. Chacun envoie de la lumière infrarouge sur le sol et mesure combien en revient, donc un robot peut savoir où est une ligne sombre sous lui : à gauche, au milieu ou à droite.

Chaque voie a deux sorties. Sa sortie analogique (A1 à A5) est une tension qui monte au-dessus d'une surface sombre et baisse au-dessus d'une surface claire. Sa sortie numérique (D1 à D5) vient d'un comparateur : elle passe à l'état haut au-dessus d'une ligne sombre et à l'état bas au-dessus d'un sol clair, et la petite LED de la voie s'allume tant qu'elle voit une surface claire. L'ajustable bleu règle la sensibilité : tourne-le vers le haut et plus de surfaces comptent comme sombres. Alimente-la en 3,3 V ou 5 V ; les sorties montent jusqu'à la tension d'alimentation.

On l'utilise sur les robots suiveurs de ligne : lis les cinq sorties numériques pour te diriger vers la ligne, ou les sorties analogiques pour trouver son milieu plus précisément.
