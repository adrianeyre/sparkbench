<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **joystickmodul** er en tommelstikke på et lite kort. Under stikken sitter to potensiometre på 10 kΩ. Det ene er for venstre og høyre, på VRx. Det andre er for ned og opp, på VRy.

Når stikken står i midten, ligger hver utgang på halv forsyningsspenning, så analogRead gir omtrent 512. Skyv den helt ut, så går avlesningen mot 0 eller mot 1023.

Trykk stikken ned for å koble SW til GND. SW har ingen pull-up, så bruk INPUT_PULLUP.

På benken kan du dra i stikken under en kjøring. Slipp, så spretter den tilbake til midten.
