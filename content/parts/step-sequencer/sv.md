<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **stegsekvenserare** spelar ett mönster av åtta toner, en i taget. Varje gång dess CLK-pinne (klocka) går hög går den vidare till nästa ton. Efter den åttonde tonen börjar den om.

Den har tre stift: VCC och GND för ström, och CLK. Mönstrets fart beror på hur snabbt du pulsar CLK. En 555-timer som körs som pulsgenerator är ett bra sätt att klocka den och spela en jämn slinga.

Stegsekvenserare används i elektronisk musik för att spela upprepade slingor, basgångar och arpeggion, som är tonerna i ett ackord spelade efter varandra.
