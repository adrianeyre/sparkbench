<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **joystickmodul** är en tumspak på ett litet kort. Under spaken sitter två potentiometrar på 10 kΩ. En är för vänster och höger, på VRx. Den andra är för ner och upp, på VRy.

När spaken är i mitten är varje utgång halva matningen, så analogRead ger ungefär 512. Tryck den hela vägen och värdet går nära 0 eller nära 1023.

Tryck ner spaken för att koppla ihop SW med GND. SW har ingen pull-up, så använd INPUT_PULLUP.

På Arbetsbänken: dra i spaken under en Körning. Släpp så fjädrar den tillbaka till mitten.
