<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **joystickmodul** er en tommelstik på et lille print. Under stikken sidder to 10 kΩ potentiometre. Det ene er til venstre og højre, på VRx. Det andet er til ned og op, på VRy.

Når stikken er i midten, er hver udgang på halvdelen af forsyningen, så analogRead giver ca. 512. Skub den helt ud, og aflæsningen går mod 0 eller mod 1023.

Tryk stikken ned for at forbinde SW til GND. SW har ingen pull-up, så brug INPUT_PULLUP.

På Værkbænken kan du trække i stikken under en kørsel. Slip, og den fjedrer tilbage til midten.
