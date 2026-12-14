## title

Välj en ljudsensor

## summary

En ljudsensormodul höjer sin utgång när den hör ett högt ljud. Använd den för att blinka med en LED vid ett handklapp.

## complete

Ditt klapplius fungerar. Modulens mikrofon lyssnar, och OUT går hög när ljudet passerar dess nivå. Lysdioden lyser medan OUT är hög. En knacksensor är byggd för att höra en knackning på en yta och drar i stället sin utgång lågt, så dess lysdiod skulle gå åt andra hållet.

## step:add-module

Lägg till en **ljudsensor**-modul. **Ljudsensor** eller **Stor ljudsensormodul** går bra. Dess VCC går vid den röda kabeln, dess GND vid den svarta kabeln och dess OUT vid 330 Ω-motståndet. Tryck på **Kör**. Det är tyst i rummet, så lysdioden förblir mörk.

## step:clap

Markera modulen och sänk **Tystnad** till 10 %, som om någon klappade. Lysdioden tänds.

## tip:clap

Markera modulen och skjut sedan **Tystnad** nedåt medan kretsen kör.

## hint:needs-module

Dra en **ljudsensor**-modul från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är ihopkopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:vcc-not-to-plus

Modulens VCC måste dela kolumn med den röda kabeln.

## hint:gnd-not-to-minus

Modulens GND måste dela kolumn med den svarta kabeln.

## hint:out-not-to-led

Modulens OUT måste dela kolumn med 330 Ω-motståndet.

## hint:led-dark

Lysdioden lyser, men det är tyst i rummet. Kolla att OUT inte är kopplad till den röda kabeln.

## hint:led-lit-early

Lysdioden lyser, men det är tyst i rummet. Kolla att OUT inte är kopplad till den röda kabeln.

## hint:led-lit

Lysdiodens ström är inte rätt än.

## hint:too-quiet

Lysdioden är fortfarande mörk. Markera modulen och sänk **Tystnad** till 10 %.

## deeper:sensitivity-dial

En riktig ljudmodul har en liten ratt som ställer in hur högt ett ljud måste vara. Här står stimulus **Tystnad** för ljudnivån: låg tystnad betyder högt oväsen. Ljudsensorn slår om vid 40 %, den stora vid 60 % och knacksensorn vid 20 %.
