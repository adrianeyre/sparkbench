<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **ESC** (elektronischer Drehzahlregler) treibt einen bürstenlosen Motor aus einem Akku an.

Er nimmt Servo-Impulse auf, nutze also die Servo-Bibliothek. Ein Impuls von 1 ms heißt Stopp, und 2 ms heißt Vollgas.

Wenn er Strom bekommt, spielt er drei aufsteigende Töne. Dann wartet er auf einen Stopp-Impuls, bevor er läuft. Das nennt man Scharfschalten. Sieht er zuerst Vollgas, piept er und bleibt aus.

Sein 5V-Draht ist ein BEC: eine 5-V-Versorgung, die dein Board versorgen kann.
