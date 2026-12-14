<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **tubo nixie** è un tubo di vetro pieno di gas neon. Dentro, dieci catodi sottili di metallo, ognuno piegato a forma di una cifra da 0 a 9, sono impilati uno dietro l'altro, con un anodo a rete fine intorno. Questo ha anche due minuscoli punti decimali.

Metti circa **170 V** sull'anodo attraverso una resistenza (da 10 a 15 kΩ), e porta un catodo a 0 V: il gas intorno a quel catodo si illumina di arancione, con la forma della sua cifra. Il bagliore ha bisogno di circa 140 V ai suoi capi, e la resistenza fissa una corrente di circa 2,5 mA. Senza la resistenza la corrente sale senza controllo e brucia il catodo.

Una scheda non può commutare 170 V con i suoi pin. Gli orologi veri usano un chip driver o transistor ad alta tensione per portare basso ogni catodo.

**Sicurezza:** 170 V possono dare una scossa dolorosa e pericolosa. Nella vita reale non toccare mai l'anodo o i piedini del tubo quando è alimentato.

Si usa per orologi retrò dalla luce calda.
