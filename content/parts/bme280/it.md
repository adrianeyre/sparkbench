<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **BME280** è una piccola stazione meteo su un solo chip. Misura la temperatura, l'umidità (quanto vapore acqueo contiene l'aria, in percentuale) e la pressione dell'aria, che dà anche la tua altezza sul livello del mare.

Assomiglia al BMP280 e ha gli stessi sei pin: VCC, GND, SCL, SDA, CSB e SDO. Funziona solo a 3,3 V. Parla I2C a 0x76 (0x77 con SDO alto), oppure SPI quando CSB viene portato in basso. Il suo ID del chip è diverso da quello del BMP280, quindi una libreria per BMP280 non avvia un BME280, e viceversa.

Come il BMP280, misura quando glielo chiedi (modalità forzata) o da solo ogni tanto (modalità normale), e una libreria trasforma i suoi numeri grezzi in unità vere con i numeri di calibrazione memorizzati nel chip.
