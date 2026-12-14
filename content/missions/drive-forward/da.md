<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Kør ligeud

## summary

Sæt motordriveren i en robot, og se den køre hen til en målzone i arenaen.

## complete

Din robot kørte frem på målzonen. Begge hjul drejede fremad med samme fart, så den kørte i en lige linje. Undervejs kiggede dens hoved til venstre og højre.

## step:add-driver

Robotten skal have en **motordriver** mellem boardet og motorerne. Et ben på boardet kan ikke give en motor nok strøm, men det kan driveren. Sæt motordriver-chippen hen over midten af fumlebrættet. Dens ledninger er der allerede.

## step:drive

Åbn **Arena**, og tryk på **Kør**. Robotten kører frem i to sekunder. Den skal stoppe på den grønne målzone og kigge til venstre og højre undervejs.

## tip:drive

Vælg **Arena** over værkbænken, og tryk så på **Kør**. Hvis du starter på værkbænken, står robotten løftet op, så den ikke kan køre. Sker det, så tryk på **Nulstil** og kør igen i arenaen.

## hint:needs-driver

Tag motordriver-chippen fra dele-skuffen.

## hint:left-motor-not-on-driver

Den venstre motors ledning skal nå driverens ben 3. Sæt chippen der, hvor hintet viser.

## hint:right-motor-not-on-driver

Den højre motors ledning skal nå driverens ben 11. Sæt chippen der, hvor hintet viser.

## hint:driver-not-on-board

Driverens ben 2 skal forbindes med boardets ben 4. Sæt chippen der, hvor hintet viser.

## hint:missed-goal

Robotten nåede ikke målzonen. Tjek, at du startede i arenaen, og at begge hjul drejer fremad.

## hint:head-still

Hovedet drejede ikke. Tjek ledningen fra boardets ben 9 til servoen.

## deeper:h-bridge

Inde i motordriveren er der to **H-broer**, én til hver motor. En H-bro har fire kontakter rundt om motoren. Luk ét par, så løber strømmen den ene vej, og motoren drejer fremad. Luk det andet par, så løber den den anden vej, og motoren drejer baglæns. Boardet bestemmer kun, hvilket par der er lukket. Batteriet giver strømmen.
