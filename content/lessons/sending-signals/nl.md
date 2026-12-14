## title

Signalen sturen

## summary

Het ene board stuurt een bericht in flitsen infrarood licht, en een ander leest het.

## overview

Een tv-afstandsbediening heeft geen draad naar de tv. Hij stuurt zijn bericht als flitsen **infrarood licht**. Jij kunt het niet zien, maar de tv wel.

De flitsen zijn niet willekeurig. Ze vormen een patroon van korte en lange pauzes. Het is een code. De zender maakt de code, en de ontvanger leest hem terug. Beide moeten het eens zijn over de code. Afstandsbedieningen gebruiken vaak een code die **NEC** heet.

De ontvanger is een klein onderdeel met een sensor en een chip in één. Hij negeert constant licht en luistert naar het patroon. Hij stuurt het schone resultaat naar een pin van een board.

## components

- **Batterij**: 9 V, voor beide boards.
- **Zenderboard**: een microcontroller met een programma. Het stuurt de toetsen 1, 2 en 3, één per seconde.
- **Weerstand**: 220 Ω, om de infrarood-LED veilig te houden.
- **Infrarood-LED**: stuurt de flitsen.
- **IR-ontvanger**: leest de flitsen.
- **Ontvangerboard**: een tweede microcontroller. Zijn programma leest elk bericht en laat de led omklappen.
- **Led en weerstand**: geel, met 330 Ω.

## circuit

Druk op **Start** en open de **Seriële monitor** van het ontvangerboard. Eén keer per seconde toont hij een nieuwe toets: 12, 24 en 94.

Elke keer klapt de gele led om. Geen Draad verbindt de signalen van de twee boards. Het bericht steekt de kloof over als licht.

Selecteer elk board om zijn programma te lezen. Draai de infrarood-LED verkeerd om en er komt niets door.

## maths

Over de infrarood-LED staat ongeveer 1,2 V. De weerstand neemt de rest van de 5 V-pin:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

De code wordt verstuurd met ongeveer 38 000 flitsen per seconde. Dat is de **draaggolf**. De ontvanger luistert alleen naar die snelheid. Een lamp of de zon voert hem dus niet om de tuin.

Een NEC-bericht heeft 32 bits. Elke bit duurt ongeveer 1,1 tot 2,2 ms. Eén bericht duurt dus ongeveer {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Licht is maar één manier om een signaal te sturen. Twee boards kunnen ook praten over draden. Dat heet **serieel**, met één draad voor elke richting. Radio doet het zonder draden en zonder zichtlijn. Ze doen allemaal hetzelfde werk. Een zender maakt van een bericht een patroon, en een ontvanger maakt van het patroon weer een bericht.
