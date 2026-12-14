<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SIM800L** to mały telefon komórkowy 2G na płytce. Program wysyła mu **polecenia AT** przez port szeregowy (na przykład `AT+CMGS`, żeby wysłać SMS-a), a on potrafi wysyłać i odczytywać **SMS-y**, wykonywać **połączenia** i używać **GPRS** do zapytań internetowych. Tutaj SMS-y i połączenia trafiają do **udawanego telefonu**, a zapytania internetowe do **udawanej sieci**; prawdziwa sieć nigdy nie jest używana.

Zasilanie to trudna część. VCC potrzebuje **3,4–4,4 V**, na przykład z ogniwa litowo-jonowego albo przetwornicy obniżającej, i musi dawać **impulsy 2 A** za każdym razem, gdy moduł nadaje. Pin 3,3 V płytki tego nie da rady, więc napięcie spada, a moduł **traci zasilanie** i się restartuje. **5 V go uszkadza.** Załóż duży kondensator (około 1000 µF) między VCC i GND, żeby pomóc przy impulsach.

Jego RXD i TXD używają logiki **2,8 V**: piny płytki 3,3 V do niego pasują; z płytki 5 V obniż TX dzielnikiem. Osłab sygnał bodźcem **Zasięg komórkowy**; przy 0 nie znajduje sieci. Nadaje się do alarmów, które wysyłają ci SMS-a, zdalnych przełączników i lokalizatorów daleko od Wi-Fi.
