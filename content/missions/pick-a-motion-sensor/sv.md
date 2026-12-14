## title

Välj en rörelsesensor

## summary

En PIR eller en mini-PIR höjer sin utgång när något varmt rör sig nära. Tänd en lysdiod med den.

## complete

Ditt rörelseljus fungerar. När inget rör sig förblir modulens OUT-ben lågt. När någon kommer inom räckhåll går OUT högt och lysdioden tänds. En PIR känner kroppsvärme som rör sig.

## step:add-module

Lägg till en **rörelsesensor**-modul. **PIR-rörelsesensor** eller **Mini-PIR-sensor** duger. Dess VCC går vid den röda kabeln, dess GND vid den svarta kabeln och dess OUT vid 330 Ω-motståndet. Tryck på **Kör**. Ingen är i närheten, så lysdioden förblir mörk.

## step:someone-comes

Markera modulen och sänk **Avstånd till hinder** till 100 cm, som om någon gick fram. Lysdioden tänds.

## tip:someone-comes

Markera modulen och skjut sedan **Avstånd till hinder** nedåt medan kretsen går.

## hint:needs-module

Dra en **rörelsesensor**-modul från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:vcc-not-to-plus

Modulens VCC måste dela kolumn med den röda kabeln.

## hint:gnd-not-to-minus

Modulens GND måste dela kolumn med den svarta kabeln.

## hint:out-not-to-led

Modulens OUT måste dela kolumn med 330 Ω-motståndet.

## hint:led-dark

Lysdioden är tänd, men ingen är i närheten. Kontrollera att OUT inte är kopplad till den röda kabeln.

## hint:led-lit-early

Lysdioden är tänd, men ingen är i närheten. Kontrollera att OUT inte är kopplad till den röda kabeln.

## hint:led-lit

Lysdiodernas ström är inte rätt än.

## hint:nobody-near

Lysdioden är fortfarande mörk. Markera modulen och sänk **Avstånd till hinder** till 100 cm.

## deeper:three-kinds

En PIR-sensor (passiv infraröd) håller utkik efter en varm kropp som rör sig över dess synfält. Mini-PIR:en gör samma sak i ett mindre hölje. Radarmodulen RCWL-0516 är annorlunda: den skickar ut radiovågor och lyssnar efter rörelse i det som studsar tillbaka, så den ser genom tunna väggar och plast, vilket en PIR inte kan.
