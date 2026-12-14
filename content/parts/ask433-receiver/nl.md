<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **433 MHz-ontvanger** is de luisterende helft van de 433 MHz-radioverbinding. Als een 433 MHz-zender op dezelfde frequentie zendt, kopieert de ontvanger zijn pulsen naar zijn DATA-pin, zodat het ontvangende board dezelfde HIGHs en LOWs ziet als het zendende board maakte.

Het is een lang groen printje met vier pinnen: VCC, DATA, DATA en GND (de twee DATA-pinnen zijn verbonden). Hij heeft 5 V nodig: onder ongeveer 4,5 V hoort hij niets. Zijn groene spoeltje met de koperen kern stemt hem af, en zijn LM358-chip maakt van het zwakke radiosignaal nette logische niveaus. Een draad van 17 cm in het ANT-gaatje helpt.

Als niets zendt, zet de ontvanger zijn versterking helemaal open en ratelt DATA met willekeurige ruis. Daarom gebruikt een programma de RadioHead-bibliotheek (`RH_ASK`): die wacht op een startpatroon, ontcijfert het bericht en controleert de som, zodat de ruis wordt genegeerd. Zender en ontvanger moeten dezelfde snelheid gebruiken, zoals 2000 bits per seconde. Hij past bij deurbellen, afstandsbedieningen en sensorbakens.
