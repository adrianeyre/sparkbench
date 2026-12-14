<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Drej på stedet

## summary

Drej det ene hjul fremad og det andet baglæns, så snurrer robotten rundt, hvor den står.

## complete

Din robot snurrede rundt på stedet. Dens hjul drejede med samme fart, men hver sin vej, så dens midte stod stille. Sådan drejer en robot med to drevne hjul uden at køre væk.

## step:join-enables

Motordriveren virker kun, når dens **enable**-ben er HIGH. Boardet sætter sine ben 5 og 6 til HIGH. Tilføj to ledninger: én fra boardets ben 5 til driverens ben 1, og én fra ben 6 til driverens ben 9.

## step:spin

Åbn **Arena**, og tryk på **Kør**. Det venstre hjul drejer baglæns og det højre fremad. Se robotten snurre rundt mindst én gang uden at køre væk.

## tip:spin

Vælg **Arena** over værkbænken, og tryk så på **Kør**. Hvis du starter på værkbænken, står robotten løftet op, så den ikke kan køre. Sker det, så tryk på **Nulstil** og kør igen i arenaen.

## hint:left-enable-missing

Forbind boardets ben 5 med driverens ben 1, der hvor hintet viser.

## hint:right-enable-missing

Forbind boardets ben 6 med driverens ben 9, der hvor hintet viser.

## hint:not-spinning

Robotten har ikke snurret rundt én gang endnu. Tjek, at du kører i arenaen, og at begge enable-ledninger sidder i.

## hint:wandered-off

Robotten kørte væk i stedet for at dreje, hvor den står. Begge hjul skal dreje med samme fart, men hver sin vej.

## deeper:turn-radius

Når begge hjul drejer samme vej med forskellig fart, kører robotten i en bue. Jo større forskellen er, jo skarpere er buen. Når farterne er lige store og modsatte, skrumper buen til et punkt: midten af akslen. Det er en drejning på stedet.
