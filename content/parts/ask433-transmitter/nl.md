<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **433 MHz-zender** is de zendende helft van de goedkoopste radioverbinding die er is. Zolang zijn DATA-pin HIGH is, zendt hij een draaggolf op 433 MHz; zolang DATA LOW is, is hij stil. De draaggolf zo aan- en uitzetten heet amplitude-shift keying (ASK), of aan-uitmodulatie.

Het is een klein vierkant groen printje met drie pinnen: DATA, VCC en GND. VCC neemt 3 tot 12 V, en meer volt zendt verder. Zijn ronde metalen busje is de SAW-resonator die de frequentie vastlegt. Een draad van 17 cm gesoldeerd aan het ANT-plaatje (een kwart van de golflengte) maakt het bereik veel groter.

Op zichzelf schakelt hij alleen een draaggolf, dus een board gebruikt de RadioHead-bibliotheek (`RH_ASK`) om een bericht om te zetten in een reeks pulsen met een startpatroon en een controlesom. Een 433 MHz-ontvanger op dezelfde frequentie hoort het. Dezelfde modules bestaan ook voor 315 MHz; een 315 MHz-paar kan een 433 MHz-paar niet horen. Ze passen bij draadloze deurbellen, schakelaars op afstand en eenvoudige sensorbakens.
