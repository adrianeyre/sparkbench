## title

Een deurbel dempen

## summary

Zet een X2-veiligheidscondensator over de 12 V-kant van een deurbeltransformator.

## complete

De X2-condensator zit over de 12 V-kant van de transformator. Hij laat maar een paar milliampère door, dus de bel verandert niet. Echte nemen elektrische ruis op. Werk nooit aan echte netspanning: dit is een simulatie.

## step:add-the-capacitor

Voeg een **X2-veiligheidscondensator** toe op het breadboard. Verbind één pootje met S1 van de transformator en het andere pootje met zijn S2. Stel zijn capaciteit in op 1 µF.

## step:run-it

Druk op **Start**. De bel trekt aan zoals eerder. Er loopt ook een kleine stroom door de condensator.

## tip:add-the-capacitor

Verbind vanaf de transformator met een gaatje in dezelfde kolom als elk pootje van de condensator.

## tip:run-it

Druk op Start en laat het draaien.

## hint:no-capacitor

Voeg een X2-veiligheidscondensator toe aan het breadboard en stel hem in op 1 µF.

## hint:across-secondary

Verbind één pootje met S1 van de transformator en het andere pootje met zijn S2.

## hint:bell-silent

De spoel trekt geen stroom. Draait de schakeling?

## hint:capacitor-idle

De condensator voert nog geen stroom. Controleer zijn Draden en start dan.

## deeper:x2-rating

X2-condensatoren zijn gemaakt om veilig uit te vallen op de netspanning: als er een doorslaat, gaat hij open in plaats van in brand te vliegen. Ze zijn bestemd voor 275 V wisselspanning. Hier zit hij op 12 V, waar een condensator van 1 µF ongeveer 4 mA doorlaat, omdat de stroom 2π keer de frequentie is, keer de capaciteit, keer de spanning.
