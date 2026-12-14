## title

Meny med två paneler

## summary

En 5-vägsbrytare använder ett ben för varje håll. Ett AD-tangentbord lägger fem knappar på ett enda analogt ben.

## complete

Kortet nämnde varje knapp du tryckte på. 5-vägsbrytaren behövde fem ben och en gemensam kabel. AD-tangentbordet behövde bara ett ben: varje knapp ger sin egen spänning, och kortet skiljer dem åt på avläsningen.

## step:add-ad

Ett **mikrokontroller**-kort med en gul lysdiod är redan på plats. Lägg till ett **AD-tangentbord**. Koppla dess OUT-ben till kortets A0-ben, dess **+**-ben till 5V-benet och dess GND-ben till den svarta kabeln. Tryck på **Kör**, markera tangentbordet och tryck på **Knapp 3**.

## step:add-nav

Lägg till en **5-vägs navigeringsbrytare**. Koppla dess COM-ben till den svarta kabeln. Koppla dess UP-, DWN-, LFT-, RHT- och MID-ben till kortets ben 2, 3, 4, 5 och 6. Tryck på **Kör**, markera brytaren och använd **Skjut upp**.

## hint:needs-ad

Dra ett **AD-tangentbord** från lådan **Delar** till arbetsbänken.

## hint:out-not-on-a0

Tangentbordets OUT-ben måste kopplas till kortets A0-ben.

## hint:vcc-not-on-5v

Tangentbordets +-ben måste kopplas till kortets 5V-ben.

## hint:ad-gnd-not-to-minus

Tangentbordets GND-ben måste kopplas till den svarta kabeln.

## hint:button-not-seen

Kortet har inte sett “Button 3”. Tryck på **Kör**, markera sedan tangentbordet och tryck på **Knapp 3**.

## hint:needs-nav

Dra en **5-vägs navigeringsbrytare** från lådan **Delar** till arbetsbänken.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:com-not-to-minus

Brytarens COM-ben måste kopplas till den svarta kabeln.

## hint:up-not-on-pin

Brytarens UP-ben måste kopplas till kortets ben 2.

## hint:mid-not-on-pin

Brytarens MID-ben måste kopplas till kortets ben 6.

## hint:up-not-seen

Kortet har inte sett “Up”. Tryck på **Kör**, markera sedan brytaren och använd **Skjut upp**.

## deeper:ladder-of-voltages

Inuti AD-tangentbordet sitter en rad motstånd mellan matningen och OUT-benet. Varje knapp tappar raden på ett olika ställe, så varje ger sin egen spänning. Ett analogt ben kan skilja fem knappar åt. Priset är att två knappar som trycks samtidigt ger en grumlig avläsning.
