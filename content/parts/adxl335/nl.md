<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ADXL335** is een versnellingsmeter met drie assen en analoge uitgangen. X, Y en Z zijn elk een spanning: **1,65 V** als er langs die as niets trekt, en **0,33 V meer voor elke g** (tot ±3 g). Als hij plat ligt, voelt Z de zwaartekracht (1 g, dus ongeveer 1,98 V) en lezen X en Y 1,65 V.

Het GY-61-printje heeft vijf pinnen: VCC, X, Y, Z en GND. Dankzij de spanningsregelaar werkt hij op 3 V tot 5 V. Een board leest elke as met `analogRead`, dus je hebt geen bibliotheek nodig. Achter elke uitgang zit een eigen weerstand van 32 kΩ in de chip.

Hij past bij hellingmeters, schuddetectors en eenvoudige gamecontrollers. Op een robot in de Arena voelt hij de zwaartekracht als de robot kantelt.
