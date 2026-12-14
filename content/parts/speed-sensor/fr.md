<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ce **capteur de vitesse** est un capteur optique à fente avec une roue codeuse à 20 fentes. Une LED infrarouge éclaire à travers la fente vers un phototransistor, et un comparateur LM393 en fait un signal numérique net. Quand la roue tourne, **OUT** passe à l'état haut quand une ailette bloque la lumière et à l'état bas quand une fente la laisse passer.

La carte a trois broches : VCC, GND et OUT, et fonctionne de 4,5 V à 5,5 V. La roue donne **20 impulsions par tour**, donc une carte qui les compte (de préférence avec une interruption) calcule la vitesse : impulsions en une seconde ÷ 20 × 60 donne les tours par minute.

Il convient pour mesurer la vitesse et la distance des roues d'un robot, la vitesse d'un ventilateur, et pour les compte-tours.
