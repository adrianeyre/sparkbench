<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4051** är en analog multiplexer: en elektronisk vridomkopplare med åtta lägen. Tre adresslinjer, A, B och C, väljer en av kanalerna 0 till 7 och kopplar den till COM. Signaler passerar åt båda hållen, så den kan dela ett analogt stift mellan åtta rattar eller sensorer, eller skicka en signal ut till en av åtta platser.

Det är ett 16-poligt chip som går på 3 till 18 V mellan VDD och VSS. INH hög stänger av alla brytare. VEE är den lägsta spänning en signal får nå; koppla den till VSS för signaler mellan 0 V och VDD. Varje brytare har cirka hundra ohm när den är på, så den passar för spänningar och små strömmar, inte motorer eller starka lampor.

För att läsa en kanal ställer du A, B och C på dess nummer binärt, väntar en stund på brytaren och läser sedan COM.
