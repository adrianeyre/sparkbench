## title

Vrid en ratt för att dimma

## summary

En vridenkoder vrids runt och runt med ett klick vid varje steg. Ett kort räknar klicken och dämpar en lysdiod.

## complete

Du vred ratten tre klick och kortet räknade 3. En vridenkoder skickar två pulssignaler, CLK och DT. Ordningen de ändras i berättar för kortet åt vilket håll du vred, och varje klick är en räkning.

## step:add-encoder

Ett **mikrokontroller**-kort med en gul lysdiod sitter på kortet. Lägg till en **vridenkoder**. Koppla dess pins CLK, DT och SW till kortets pin 2, 3 och 4. Koppla dess **+**-pin till kortets 5V-pin och dess GND-pin till den svarta kabeln.

## step:turn-knob

Tryck på **Kör** och öppna **Seriemonitor**. Vrid ratten tre klick. Kortet skriver "Brightness: 3" och lysdioden lyser starkare.

## tip:turn-knob

Tryck på **Kör**. Öppna **Seriemonitor**. Vrid ratten tre klick.

## hint:needs-encoder

Dra en **vridenkoder** från lådan **Delar** till **Arbetsbänk**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:clk-not-on-pin

Enkoderns CLK måste kopplas till kortets pin 2.

## hint:dt-not-on-pin

Enkoderns DT måste kopplas till kortets pin 3.

## hint:sw-not-on-pin

Enkoderns SW måste kopplas till kortets pin 4.

## hint:vcc-not-on-5v

Enkoderns +-pin måste kopplas till kortets 5V-pin.

## hint:gnd-not-to-minus

Enkoderns GND-pin måste kopplas till den svarta kabeln.

## hint:turn-not-seen

Kortet har inte räknat tre klick. Tryck på **Kör**, markera sedan enkodern och vrid ratten. Kontrollera de fem kablarna.

## deeper:quadrature

Enkodern har två brytare inuti som öppnar och stänger ett kvarts varv ifrån varandra. Vrid åt ena hållet och CLK ändras före DT. Vrid åt andra hållet och DT ändras först. Kortet behöver bara se vilken som kom först. Det kallas **kvadratur**. Till skillnad från en potentiometer har en enkoder inget ändläge och ingen fast position: den rapporterar bara hur långt den har rört sig.
