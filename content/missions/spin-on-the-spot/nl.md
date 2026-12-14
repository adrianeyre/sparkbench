<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Draai op de plek

## summary

Laat het ene wiel vooruit draaien en het andere achteruit, en de robot draait rond op de plek waar hij staat.

## complete

Je robot draaide rond op de plek. Zijn wielen draaiden even snel, maar elk een andere kant op, dus zijn midden bleef stil. Zo draait een robot met twee aangedreven wielen zonder weg te rijden.

## step:join-enables

De motordriver werkt alleen als zijn **enable**-pinnen HIGH zijn. Het bord zet zijn pinnen 5 en 6 HIGH. Voeg twee draden toe: één van pin 5 van het bord naar pin 1 van de driver, en één van pin 6 naar pin 9 van de driver.

## step:spin

Open de **Arena** en druk op **Start**. Het linkerwiel draait achteruit en het rechterwiel vooruit. Kijk hoe de robot minstens één keer rond draait, zonder weg te dwalen.

## tip:spin

Kies **Arena** boven de Werkbank en druk dan op **Start**. Start je op de Werkbank, dan blijft de robot opgekrikt en kan hij niet rijden. Gebeurt dat, druk dan op **Reset** en start opnieuw in de Arena.

## hint:left-enable-missing

Verbind pin 5 van het bord met pin 1 van de driver, waar de doorzichtige hint het laat zien.

## hint:right-enable-missing

Verbind pin 6 van het bord met pin 9 van de driver, waar de doorzichtige hint het laat zien.

## hint:not-spinning

De robot is nog niet één keer rond gedraaid. Kijk of je in de Arena start en of beide enable-draden erin zitten.

## hint:wandered-off

De robot reed weg in plaats van te draaien waar hij staat. Beide wielen moeten even snel draaien, elk een andere kant op.

## deeper:turn-radius

Als beide wielen dezelfde kant op gaan, maar niet even snel, rijdt de robot een bocht. Hoe groter het verschil, hoe krapper de bocht. Als de snelheden gelijk en tegengesteld zijn, krimpt de bocht tot een punt: het midden van de as. Dat is draaien op de plek.
