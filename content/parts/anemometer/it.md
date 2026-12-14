<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **anemometro a coppe** misura la velocità del vento. Tre coppe su un perno girano nel vento, e un magnete sul perno chiude un interruttore reed una volta per giro. L'interruttore si chiude una volta al secondo per ogni 2,4 km/h di vento.

Ha due fili, A e B: i due capi dell'interruttore. Collega uno a un pin della scheda impostato come INPUT_PULLUP e l'altro a GND; il pin legge LOW mentre l'interruttore è chiuso (qui, per metà di ogni giro). Conta i fronti di discesa, meglio con un interrupt, per qualche secondo: km/h = chiusure al secondo × 2,4.

Imposta la **Velocità del vento** durante un'esecuzione. Sta con la banderuola e il pluviometro in una stazione meteo.
