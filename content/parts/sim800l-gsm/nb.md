<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SIM800L** er en liten 2G-mobiltelefon på et kretskort. Et Program sender den **AT-kommandoer** over seriell (for eksempel `AT+CMGS` for å sende en SMS), og den kan sende og lese **SMS-er**, ringe **samtaler** og bruke **GPRS** til nettforespørsler. Her går SMS-er og samtaler til **late-som-telefonen**, og nettforespørsler til **late-som-nettverket**; et ekte nettverk blir aldri brukt.

Strømmen er det vanskelige. VCC trenger **3,4–4,4 V**, for eksempel fra en Li-ion-celle eller en buck-omformer, og må gi **støt på 2 A** hver gang den sender. 3,3 V-pinnen på et kort klarer ikke det, så spenningen synker, og modulen får **brownout** og starter på nytt. **5 V ødelegger den.** Sett en stor kondensator (omtrent 1000 µF) mellom VCC og GND for å hjelpe med støtene.

RXD og TXD bruker **2,8 V**-logikk: Pinnene på et 3,3 V-kort passer; fra et 5 V-kort må du senke TX med en spenningsdeler. Bruk stimulusen **Mobilsignal** for å svekke signalet; på 0 finner den ikke nettverket. Den passer til alarmer som sender deg SMS, fjernbrytere og sporere langt fra Wi-Fi.
