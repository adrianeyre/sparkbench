## title

Läs av en joystick

## summary

En tumjoystick är två potentiometrar och en knapp. Ett kort läser var spaken står.

## complete

Kortet läste din spak. I vila ligger varje axel nära mitten, ungefär 512. Skjuten hela vägen åt ett håll läser den ungefär 1023. Spaken är två potentiometrar, en för vänster och höger och en för upp och ner. Att trycka in spaken är en knapp.

## step:add-stick

Ett **mikrokontrollerkort** med en röd och en grön lysdiod sitter på kortet. Lägg till en **joystick**. Koppla dess stift VRx och VRy till kortets stift A0 och A1, och dess stift SW till stift 2. Koppla dess stift **+5V** till kortets stift 5V, och dess stift GND till den svarta kabeln.

## step:press-stick

Tryck på **Kör** och öppna **Seriemonitor**. Kortet skriver ut X och Y, båda nära 512. Markera joysticken och använd **Tryck och håll**. Kortet lägger till ordet ”pressed”.

## tip:press-stick

Tryck på **Kör**. Öppna **Seriemonitor**. Tryck in spaken.

## hint:needs-stick

Dra en **joystick** från lådan **Delar** till arbetsbänken.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:vrx-not-on-a0

Joystickens VRx måste förbindas med kortets stift A0.

## hint:vry-not-on-a1

Joystickens VRy måste förbindas med kortets stift A1.

## hint:sw-not-on-pin

Joystickens SW måste förbindas med kortets stift 2.

## hint:vcc-not-on-5v

Joystickens stift +5V måste förbindas med kortets stift 5V.

## hint:gnd-not-to-minus

Joystickens stift GND måste förbindas med den svarta kabeln.

## hint:press-not-seen

Kortet har inte sett tryckningen. Tryck på **Kör**, markera sedan joysticken och använd **Tryck och håll**. Kontrollera de fem kablarna.

## deeper:two-pots

Varje axel är en 10 kΩ-potentiometer med spaken på släpkontakten. I mitten ligger släpkontakten på halva matningsspänningen, så kortet läser ungefär 512 av 1023. Skjut spaken åt ett håll så stiger spänningen. Skjut den åt andra hållet så sjunker den.
