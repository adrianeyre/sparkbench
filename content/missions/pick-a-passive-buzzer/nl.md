## title

Kies een passieve zoemer

## summary

Een passieve zoemer heeft geen eigen deuntje. Een 555-timer geeft hem een signaal, en hij speelt op die toonhoogte.

## complete

Je zoemer speelt een toon. De 555 schakelt zijn uitgang honderden keren per seconde aan en uit. Een passieve zoemer volgt dat signaal, dus de toon is die van de timer. Een magnetische zoemer en een mini-piëzozoemer werken op dezelfde manier, met een ander geluid en een andere stroom.

## step:add-capacitor

De 555-timer en zijn twee weerstanden staan klaar. Voeg een **keramische condensator** toe van de pinnen 2 en 6 van de timer naar de −rail. Zijn 100 nF is precies goed.

## step:add-buzzer

Voeg een **passieve zoemer** toe van de uitgang van de timer (pin 3) naar de −rail. Een **magnetische zoemer** of een **mini-piëzozoemer** kan ook. Druk op **Start**.

## hint:needs-capacitor

Sleep een **keramische condensator** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:capacitor-not-on-timer

Eén pootje van de condensator moet een kolom delen met de Draad van de pinnen 2 en 6. Het andere pootje gaat naar de −rail.

## hint:needs-buzzer

Sleep een **passieve zoemer** uit de la **Onderdelen**.

## hint:buzzer-not-on-output

Het +pootje van de zoemer moet een kolom delen met pin 3 van de timer.

## hint:buzzer-not-to-minus

Het −pootje van de zoemer moet naar de −rail.

## hint:keep-running

Laat de schakeling nog wat langer draaien.

## hint:no-sound

De zoemer krijgt nooit een hoge spanning. Controleer de condensator en of de zoemer op pin 3 zit.

## hint:stuck-on

De spanning van de zoemer daalt nooit. De timer wisselt niet. Controleer de condensator.

## deeper:passive-or-active

Een passieve zoemer is alleen een spoel of een kristal dat beweegt als de spanning verandert. De toonhoogte komt van het signaal, dus één zoemer kan veel noten spelen. Een actieve zoemer heeft zijn eigen oscillator en speelt altijd één toon. Een passieve is goedkoper om te maken, en hij heeft een signaalbron nodig zoals een 555 of de tone() van een bord.
