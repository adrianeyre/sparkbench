<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bwrdd mawr, cyflym wedi'i adeiladu o amgylch y SAM3X8E, sglodyn ARM 32-did sy'n rhedeg ar 84 MHz, yw **bwrdd arddull Due**. Mae ganddo'r un gosodiad pinnau â'r bwrdd arddull Mega, ond mae'n gweithio ar **3.3 V**: mae signal 5 V ar bin yn ei niweidio.

Mae ganddo 12 mewnbwn analog, A0 i A11, a dau bin **DAC**, DAC0 a DAC1. Mae DAC (trawsnewidydd digidol-i-analog) yn rhoi foltedd gwir, cyson, nid pwls PWM: mae analogWrite ar bin DAC yn gosod lefel rhwng tua 0.55 V a 2.75 V.

Mae ei borth USB brodorol yn gadael iddo weithredu fel bysellfwrdd neu lygoden. Pwerwch ef o USB neu â 7–12 V ar VIN.
