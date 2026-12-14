<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Følg ovalen

## summary

Forbind linjesensorens venstre og højre sensor med boardet, så kører robotten hele vejen rundt om en oval af sort tape.

## complete

Din robot kørte en hel omgang rundt om ovalen uden at miste linjen. På langsiderne så den midterste sensor tapen. I svingene gled tapen ind under en sidesensor, og robotten drejede den vej.

## step:join-sides

Programmet kan endnu ikke se sensorerne på hver side af midten. Tilføj to ledninger: én fra linjesensorens **D2** til boardets ben 3 og én fra **D4** til ben 11.

## step:lap

Åbn **Arena**, og tryk på **Kør**. Robotten skal køre hele vejen rundt om ovalen og tilbage til, hvor den startede, med sensorerne over linjen hele vejen.

## tip:lap

Vælg **Arena** over værkbænken, og tryk så på **Kør**. Hvis du starter på værkbænken, står robotten løftet op, så den ikke kan køre. Sker det, så tryk på **Nulstil** og kør igen i arenaen.

## hint:left-missing

Forbind linjesensorens D2 med boardets ben 3, der hvor hintet viser.

## hint:right-missing

Forbind linjesensorens D4 med boardets ben 11, der hvor hintet viser.

## hint:lost-the-line

Robotten kørte af linjen i et sving. Den kan kun dreje, når en sidesensor fortæller boardet, hvor linjen er. Tjek begge ledninger.

## hint:no-lap

Robotten er ikke kommet rundt til sin start endnu. Lad den køre videre i arenaen, og tjek, at den følger svingene.

## deeper:bang-bang

Dette program stopper altid kun ét hjul eller kører med begge. Det styrer aldrig blødt. Det kaldes **tænd-sluk**-styring, ligesom et varmeanlæg, der enten er tændt eller slukket. Det virker, men robotten vrikker. Bedre linjefølgere bruger de analoge udgange til at styre mere, jo længere linjen er fra midten.
