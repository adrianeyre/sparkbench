<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**SCD40** è un minuscolo sensore di CO₂ che misura la vera anidride carbonica con il suono: un impulso di luce scalda la CO₂ nella sua camera e un minuscolo microfono la sente (rilevamento fotoacustico). Misura anche temperatura e umidità, e legge da 400 a 2000 ppm.

Sta su una piccola scheda con VIN, GND, SCL e SDA e comunica via I2C all'indirizzo 0x62, con ogni parola seguita da un byte di controllo (checksum). Avvia la misura periodica e dà una nuova lettura ogni 5 secondi; chiedi se i dati sono pronti prima di leggerli.

Va bene per piccoli monitor di CO₂ per camere da letto e aule.
