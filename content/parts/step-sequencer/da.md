<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **trinsequencer** spiller et mønster af otte toner, én ad gangen. Hver gang dens CLK-ben (ur) går højt, går den videre til næste tone. Efter den ottende tone begynder den forfra.

Den har tre ben: VCC og GND til strøm og CLK. Mønsterets hastighed afhænger af, hvor hurtigt du pulserer CLK. En 555-timer, der kører som pulsgiver, er en god måde at takte den på og spille en jævn løkke.

Trinsequencere bruges i elektronisk musik til at spille gentagne løkker, basgange og arpeggioer, som er tonerne i en akkord spillet efter hinanden.
