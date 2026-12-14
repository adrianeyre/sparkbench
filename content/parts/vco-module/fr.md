<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module VCO** est un oscillateur commandé en tension : un circuit qui fait une note dont la hauteur est fixée par une tension. À 0 V sur sa broche CV (tension de commande), il joue un do grave. Chaque volt de plus monte la note d'une octave.

Il a trois broches : VCC et GND pour l'alimentation, et CV pour la tension de commande. CV est maintenue basse à l'intérieur du module, donc sans rien de branché il joue sa note la plus grave.

Les VCO sont le cœur de beaucoup de synthétiseurs. Envoie CV depuis un potentiomètre, un capteur de lumière ou un séquenceur pas à pas pour régler la hauteur.
