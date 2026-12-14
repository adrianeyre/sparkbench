<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SIM800L** er en lille 2G-mobiltelefon på et printkort. Et program sender den **AT-kommandoer** over seriel (for eksempel `AT+CMGS` for at sende en sms), og den kan sende og læse **sms'er**, foretage **opkald** og bruge **GPRS** til webforespørgsler. Her går sms'er og opkald til **den foregivne telefon**, og webforespørgsler til **det lade-som-om-netværk**; der bruges aldrig et rigtigt netværk.

Strømmen er det svære. VCC skal have **3,4–4,4 V**, for eksempel fra en Li-ion-celle eller en buck-konverter, og skal kunne give **stød på 2 A**, hver gang den sender. Et boards 3,3 V-ben kan ikke klare det, så spændingen falder, og modulet får en **brownout** og genstarter. **5 V ødelægger det.** Sæt en stor kondensator (omkring 1000 µF) mellem VCC og GND for at hjælpe med stødene.

Dens RXD og TXD bruger **2,8 V**-logik: Benene på et 3,3 V-board passer til den; fra et 5 V-board skal du sænke TX med en spændingsdeler. Brug stimulussen **Mobilsignal** til at svække signalet; ved 0 kan den ikke finde netværket. Den passer til alarmer, der sender dig en sms, fjernkontakter og trackere langt fra Wi-Fi.
