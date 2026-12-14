<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **kantelbakregenmeter** meet de neerslag. Een trechter laat regen druppelen in een kleine wip met aan elke kant een bakje. Als er één vol is met 0,2794 mm regen, kantelt hij, loopt leeg en brengt het andere bakje onder de trechter, en een magneet erop sluit heel even een reedcontact.

Hij heeft twee draden, A en B: de twee uiteinden van het contact. Sluit de ene aan op een pin van het board die op INPUT_PULLUP staat en de andere op GND, en tel elke korte LOW-puls, het liefst met een interrupt: neerslag in mm = kantelingen × 0,2794.

Stel tijdens het draaien de **Neerslag** in mm/h in; zware regen is 10 mm/h of meer.
