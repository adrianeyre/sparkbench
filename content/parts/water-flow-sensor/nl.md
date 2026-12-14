<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **waterstroomsensor** zit in een waterleiding. Het water laat een klein rotortje met een magneet erin draaien, en een Hall-sensor buiten de leiding schakelt elke keer als de magneet voorbijkomt.

Zijn gele draad pulseert 7,5 keer per seconde voor elke liter per minuut, dus 450 pulsen zijn één liter. Een board telt de pulsen, meestal met een interrupt. Rood is voeding (5 tot 18 V) en zwart is aarde. Hij staat op de werkbank.

Hij wordt gebruikt in watermeters, tankvullers en plantenwaterers.
