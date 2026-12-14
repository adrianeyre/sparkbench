<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MLX90614** är en infraröd termometer: den mäter temperaturen på det den pekar mot utan att röra det, från −70 till 380 °C, och sin egen (rummets) temperatur också. Den tittar genom ett litet fönster i toppen av sin runda metallburk, med ett synfält på ungefär 90°, så gå nära små föremål.

Den sitter på ett litet kort (ofta märkt GY-906) med fyra stift: VIN, GND, SCL och SDA. Den pratar I2C på adress 0x5A, med SMBus-meddelanden som har en kontrollbyte (PEC) i slutet. Värdena är klara en kvarts sekund efter att den har startat.

Den passar för pannetermometrar, för att kolla en mugg eller ett element och för att hitta varma ställen i en krets.
