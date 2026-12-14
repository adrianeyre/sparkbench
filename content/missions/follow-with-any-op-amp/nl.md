## title

Volgen met een willekeurige op-amp

## summary

Veel enkele op-amps doen hetzelfde werk. Gebruik er een om de spanning van een knop te kopiëren en een led te laten branden.

## complete

Je volger werkt. De op-amp kopieert de spanning van de knop naar zijn uitgang, en de led haalt zijn stroom uit de op-amp, niet uit de knop. Een 741, een TL071, een OP07 of een CA3140 zou dit werk allemaal doen.

## step:add-op-amp

Voeg een enkele **op-amp** toe. De klassieke **741** is een goed begin. Een **TL071**, **OP07** of **CA3140** kan ook. Zijn +ingang komt bij het middelste pootje van de knop. Voeg dan een **Draad** toe van zijn uitgang naar zijn −ingang. Dat is **terugkoppeling**. Druk op **Start**. De uitgang kopieert de knop: ongeveer 4,5 V.

## step:add-led

Voeg een **led** toe van de weerstand van 330 Ω naar de zwarte draad. Zijn lange pootje wijst naar de weerstand. Selecteer de knop en zet de **Knopstand** op 0,7. Druk op **Start**. De uitgang kopieert de knop nog steeds, en de led brandt.

## hint:needs-op-amp

Sleep een enkele op-amp uit de la **Onderdelen**. Een 741 is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:no-power

De +voedingspin van de op-amp moet een kolom delen met de rode draad. Zijn −voedingspin gaat naar de zwarte draad.

## hint:input-not-on-knob

De +ingang van de op-amp moet een kolom delen met het middelste pootje van de knop, de sleper.

## hint:no-feedback

Verbind de uitgang van de op-amp met een Draad met zijn −ingang.

## hint:output-wrong

De uitgang kopieert de knop niet. Controleer de terugkoppelingsdraad, en of de **Knopstand** in het midden staat.

## hint:led-not-on-output

De weerstand en de led moeten een keten vormen van de uitgang van de op-amp naar de zwarte draad. Het lange pootje van de led wijst naar de weerstand.

## hint:output-sags

De uitgang is niet ongeveer 6,3 V. Zet de **Knopstand** van de knop op 0,7 en controleer of de led niet direct aan de knop hangt.

## hint:led-current

De led doet nog niet wat hij moet doen.

## hint:led-dim

De led is zwak. Draai de knop omhoog naar 0,7 en druk op **Start**.

## deeper:single-chips

Deze chips hebben allemaal één op-amp erin en dezelfde pootjes. Binnenin zijn ze verschillend. De 741 is de oude klassieker. De TL071 en CA3140 hebben een zeer hoge ingangsweerstand, dus ze belasten de knop nauwelijks. De OP07 is gemaakt voor piepkleine fouten, dus hij blijft nauwkeurig. Voor één led en een knop werkt elk van hen.
