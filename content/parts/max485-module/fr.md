<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module MAX485** transforme le port série d'une carte en **RS-485** : une seule paire de fils torsadés, A et B, qui peut transporter des octets sur des centaines de mètres jusqu'à de nombreuses cartes. Il est en semi-duplex, donc un seul module peut parler à la fois. Mets **DE** (activation de l'émetteur) à HIGH pour parler et tire **RE** à LOW pour écouter ; la plupart des gens relient DE et RE à une seule broche de la carte, HIGH pendant l'envoi et LOW le reste du temps. Attends que les octets soient partis (`Serial.flush()`) avant de baisser DE, sinon la fin du message est perdue.

**DI** prend le TX de la carte et **RO** donne ce qu'il entend au RX de la carte. Relie le **A** de chaque module à A et le **B** à B : s'ils sont inversés, rien ne passe. Un long bus a besoin d'une **terminaison de 120 Ω** entre A et B à chaque bout. Le module en a une montée ; désactive **Terminaison 120 Ω en place** sur chaque module au milieu d'un bus.

Il fonctionne en **5 V** ; son DI lit sans problème le TX d'une carte en 3,3 V. Il convient aux longues liaisons série entre cartes, aux capteurs Modbus et aux machines dans les usines et les serres.
