<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **pilote de servos PCA9685** fournit 16 sorties PWM à partir de deux fils I2C, donc un seul microcontrôleur peut commander beaucoup de servomoteurs ou varier la luminosité de beaucoup de LED.

Tu règles sa fréquence, 50 Hz pour les servos, puis le moment où chaque sortie s'allume et s'éteint dans chaque cycle. Les servos sont alimentés depuis la borne V+ par leur propre alimentation, pas depuis le microcontrôleur.

On l'utilise pour des bras de robot, des robots marcheurs et d'autres projets avec beaucoup de servos.
