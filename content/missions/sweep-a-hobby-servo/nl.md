## title

Een hobbyservo laten zwaaien

## summary

Een hobbyservo draait naar een hoek. Een kleine MG90S of een grote MG996R doen hetzelfde werk vanaf één signaaldraad.

## complete

De servo zwaait naar 0° en dan naar 180°. Het bord stuurt elke 20 ms een puls, en de pulsbreedte bepaalt de hoek. Een kleine servo zoals de MG90S en een sterke zoals de MG996R gebruiken dezelfde drie draden. De grote trekt gewoon meer stroom.

## step:add-servo

Voeg een **hobbyservo** toe. Een **microservo MG90S** is een goed begin; een **servo met metalen tandwielen MG996R** of een gewone **servo** kan ook. Zijn signaalpootje gaat naar pin 9 van het bord. Zijn voedingspootje komt bij de rode draad en zijn massapootje bij de zwarte draad.

## step:run-it

Druk op **Start**. De servo zwaait van uiterste naar uiterste, één keer per seconde. Selecteer hem om te zien hoeveel stroom hij neemt.

## tip:run-it

Druk op **Start**. De servo zwaait naar 0°, wacht en zwaait dan naar 180°.

## hint:needs-servo

Sleep een **hobbyservo**, zoals de microservo MG90S, uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:signal-not-on-pin

Het signaalpootje van de servo moet een kolom delen met pin 9 van het bord.

## hint:power-not-to-plus

Het voedingspootje van de servo moet een kolom delen met de rode draad.

## hint:ground-not-to-minus

Het massapootje van de servo moet een kolom delen met de zwarte draad.

## hint:servo-current

De servo trekt nog niet de juiste stroom.

## hint:servo-still

De servo krijgt geen stroom. Controleer zijn drie pootjes.

## hint:program-silent

Druk op **Start** en wacht even tot het Programma het andere einde bereikt.

## deeper:pulse-width

Een hobbyservo wacht elke 20 ms op een puls. Een puls van 0,6 ms betekent 0°, 1,5 ms betekent het midden en 2,4 ms betekent 180°. Binnenin draait een kleine motor tot een sensor zegt dat hij die hoek heeft bereikt.

## deeper:big-and-small

De MG90S is een kleine servo met plastic of metalen tandwielen. De MG996R is groter en sterker. Een grote servo kan meer dan een ampère trekken als hij hard duwt, dus geef hem zijn eigen voeding en niet de 5 V-pin van het bord.
