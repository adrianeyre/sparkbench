## title

Luisteren met een koptelefoon

## summary

Oortjes en koptelefoons zijn zo gevoelig dat een zwak signaal genoeg is. Een weerstand houdt de 555 veilig.

## complete

Je hoort de toon in je koptelefoon. De weerstand van 1 kΩ houdt de stroom laag, ongeveer 5 mA, ruim genoeg voor een koptelefoonspoel van 16 Ω. Een zoemer zou bij zo weinig stil blijven. Een zo lichte spoel maakt zelfs van een kleine duw geluid.

## step:add-resistor

De 555-timer is klaar en maakt een toon. Voeg een **weerstand** toe van de uitgang van de timer (pin 3) naar een vrije kolom. Zijn waarde van 1 kΩ is precies goed.

## step:add-phones

Voeg een **koptelefoon** toe van het vrije pootje van de weerstand naar de −-rail. Een **oortje** kan ook. Het +-pootje gaat naar de weerstand. Druk op **Start**.

## hint:needs-resistor

Sleep een **weerstand** uit de lade **Onderdelen**. Zijn waarde is 1 kΩ.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:resistor-not-on-output

Eén pootje van de weerstand moet in dezelfde kolom zitten als de uitgang van de timer, pin 3.

## hint:needs-phones

Sleep een **koptelefoon** of een **oortje** uit de lade **Onderdelen**.

## hint:phones-not-in-chain

De keten moet zo lopen: pin 3, de weerstand, het +-pootje van de koptelefoon, het −-pootje van de koptelefoon, de −-rail.

## hint:keep-running

Laat de schakeling nog wat langer draaien.

## hint:no-sound

Er loopt bijna geen stroom. Controleer de pootjes van de koptelefoon en de weerstand.

## hint:stuck-on

Er loopt de hele tijd stroom. Controleer of de timer zijn condensator heeft.

## deeper:sensitive-coil

Een koptelefoon is 16 Ω en een oortje ongeveer 32 Ω. Met de weerstand van 1 kΩ is de stroom

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

De spanning over de koptelefoon is maar ongeveer 70 mV. Een zo lichte spoel beweegt een piepklein membraan, en dat is alles wat je oor nodig heeft.
