<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

La **24LC256** est une EEPROM : elle garde 32 Ko de données, 32 768 octets, même sans courant. Une carte l'écrit et la lit en I2C, avec une adresse de deux octets pour chaque octet.

Elle écrit par pages de 64 octets. Une écriture qui dépasse la fin d'une page revient au début de la même page. Après chaque écriture, la puce est occupée jusqu'à 5 ms et ne répond pas sur le bus, donc le programme doit attendre ou redemander.

**A0**, **A1** et **A2** fixent son adresse de 0x50 à 0x57. Tant que **WP** est à HIGH, elle ignore les écritures. Elle fonctionne de 2,5 V à 5,5 V, et chaque octet peut être écrit environ un million de fois.

On l'utilise pour garder des réglages, des meilleurs scores et des mesures enregistrées malgré une coupure de courant.
