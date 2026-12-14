<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una scheda **BTS7960** è un grande ponte H per un solo grosso motore DC. Regge fino a 43 A e 27 V, per questo ha un dissipatore.

Metti R_EN e L_EN alti per accenderla. Manda il PWM su RPWM per girare in un verso, con LPWM basso. Manda il PWM su LPWM per girare nell'altro verso.

VCC è l'alimentazione logica a 5 V dalla scheda. B+ e B− prendono la batteria del motore. M+ e M− vanno al motore.

Senza 5 V su VCC, la scheda non fa proprio niente.
