<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Kør en firkant

## summary

Kør frem, drej en kvart omgang, og gør det fire gange: robotten tegner en firkant.

## complete

Din robot kørte en firkant og endte tæt på, hvor den startede. Hver side var en lige tur. Hvert hjørne var en kvart omgang på stedet. Programmet bestemmer, hvor længe hver del varer.

## step:join-right-motor

Man kan endnu ikke fortælle den højre motor, hvilken vej den skal dreje. Tilføj to ledninger: én fra boardets ben 8 til driverens ben 10, og én fra ben 2 til driverens ben 15.

## step:square

Åbn **Arena**, og tryk på **Kør**. Robotten kører frem og drejer så til venstre på stedet, fire gange i træk. Den skal køre hen over målzonen i det fjerne hjørne og dreje hele vejen rundt.

## tip:square

Vælg **Arena** over værkbænken, og tryk så på **Kør**. Hvis du starter på værkbænken, står robotten løftet op, så den ikke kan køre. Sker det, så tryk på **Nulstil** og kør igen i arenaen.

## hint:right-input-a-missing

Forbind boardets ben 8 med driverens ben 10, der hvor hintet viser.

## hint:right-input-b-missing

Forbind boardets ben 2 med driverens ben 15, der hvor hintet viser.

## hint:missed-corner

Robotten nåede ikke det fjerne hjørne. Tjek, at begge hjul drejer fremad på de lige stykker.

## hint:not-turned-round

Robotten har ikke drejet hele vejen rundt. Tjek, at det højre hjul drejer fremad, mens det venstre drejer baglæns, ved hvert hjørne.

## deeper:dead-reckoning

Robotten ved ikke, hvor den er. Den kører bare i et stykke tid og drejer i et stykke tid. Det kaldes **bestikregning**. Små fejl lægges sammen ved hvert hjørne, så efter mange firkanter glider den væk. Rigtige robotter tjekker med sensorer, for eksempel hjultællere eller et kompas, for at holde kursen.
