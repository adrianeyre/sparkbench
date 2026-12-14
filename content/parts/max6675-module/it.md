<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **MAX6675** legge una **termocoppia di tipo K**: due metalli diversi saldati insieme in punta, che producono una piccolissima tensione, circa 41 µV per grado. Il chip la amplifica, corregge in base alla temperatura dei propri morsetti e la trasforma in un numero da **0 a 1023,75 °C** a quarti di grado.

Sa solo inviare, via SPI: la scheda porta **CS** in basso e fa uscire 16 bit da **SO** con **SCK**. Il bit 2 è attivo quando la termocoppia è aperta, scollegata o rotta, e la libreria allora legge NaN. Una nuova lettura è pronta ogni 0,22 s.

Le termocoppie misurano dove altri sensori fondono: forni, fornaci, affumicatori, saldatori e ugelli delle stampanti 3D.
