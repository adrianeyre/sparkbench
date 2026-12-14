<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MOC3021** är en opto-TRIAC. Inuti chipet lyser en infraröd LED på en pytteliten TRIAC. Ungefär 15 mA genom lysdioden tänder TRIAC:en. Det finns ingen tråd mellan de två halvorna, bara ljus.

Det är ett chip med 6 ben, med en prick som markerar ben 1. Ben 1 är lysdiodens anod och ben 2 dess katod. Ben 4 och 6 är TRIAC:en. Ben 3 och 5 används inte. Lysdioden behöver ett motstånd i serie.

Använd den för att låta ett Ben på kortet tända en större TRIAC, till exempel en BT136, som kopplar en lampa på nätspänning. Ljusgapet håller kortet åtskilt från nätet.

På Arbetsbänken är detta en simulering, så det är säkert att prova. Arbeta aldrig med riktig nätspänning. Den kan döda.
