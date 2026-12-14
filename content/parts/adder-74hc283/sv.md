<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC283** adderar två 4-bitarstal. Lägg det ena på A0 till A3 och det andra på B0 till B3.

Summan kommer ut på S0 till S3, binärt. Om summan är större än 15 går COUT hög. Det är minnessiffran, värd 16.

CIN lägger till en till. Koppla COUT på ett chip till CIN på nästa för att addera större tal.

Den går på 2 V till 6 V. Koppla CIN till − om du inte använder den.
