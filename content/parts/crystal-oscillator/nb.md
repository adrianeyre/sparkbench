<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **krystalloscillatormodul** er en krystall og kretsen som får den til å svinge, forseglet i én metallboks med fire pinner i hjørnene av fotavtrykket til en brikke med 14 pinner.

Gi den 5 V på VCC og 0 V på GND, så gir OUT-pinnen en firkantbølge med frekvensen sin. Det trengs ingen kondensatorer eller motstander.

Koble OUT til XTAL1 på en mikrokontroller for å gi den klokke, eller til en logikkbrikke som trenger en klokke. Innstillingen **Frekvens** velger 1 MHz til 20 MHz.
