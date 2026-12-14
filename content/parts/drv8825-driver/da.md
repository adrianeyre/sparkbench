<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Stepmotordriveren DRV8825** virker som A4988: Pulser på STEP flytter en bipolær stepmotor, og DIR bestemmer retningen. Den tager op til 45 V og kan dele hvert trin i 32 mikrotrin.

Den laver sin egen logikforsyning fra motorforsyningen, så den har intet VDD-ben. M0, M1 og M2 vælger mikrotrinsstørrelsen, og FLT-benet går lavt, hvis chippen lukker ned.

Den bruges, hvor en stepmotor har brug for mere spænding eller en mere jævn bevægelse.
