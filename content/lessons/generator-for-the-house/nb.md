## title

Et aggregat til huset

## summary

Ved et langt strømbrudd kan et aggregat forsyne huset. En omkobler holder det trygt.

## overview

Et **aggregat** har en motor som snurrer en spole i en magnet, og lager slik nettstrøm.

Du må aldri bare koble et aggregat til husets ledninger. Hvis nettet kom tilbake, ville de to slåss. Verre: aggregatet kunne sette spenning på nettkablene i gata, der folk kanskje jobber.

Derfor har huset en **omkobler**. I den ene stillingen kobler den huset til strømnettet. I den andre til aggregatet. Aldri til begge.

## components

- **Strømnett**: slått av. Det er strømbrudd.
- **Aggregat**: går.
- **Omkobler**: i stillingen **Strømnett**.
- **Lampe**: lyset i huset.

## circuit

Trykk på **Kjør**. Strømnettet er av, så huset er mørkt.

Velg omkobleren og sett **Stilling** til **Aggregat**. Lampen lyser fra aggregatet.

Når nettet kommer tilbake, setter du omkobleren tilbake på **Strømnett**. Midtstillingen, **Av**, kobler huset til ingen av dem.

## maths

Lampen bruker {{ lamp.wattage : W }}. Et aggregat må gi minst den samlede effekten av alt som går samtidig i huset:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Et lite aggregat på 2 kW klarer lys og et kjøleskap, men ikke en elektrisk gjennomstrømningsbereder.

## deeper:break-before-make

En omkobler er "bryt før slutt": den åpner den ene siden før den slutter den andre, så nettet og aggregatet aldri er koblet sammen, ikke engang et øyeblikk. Den kobler om både fasen og nøytralen. En automatisk omkobler gjør det samme av seg selv: den starter aggregatet når nettet faller ut, og kobler tilbake når det kommer igjen.
