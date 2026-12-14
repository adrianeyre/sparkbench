## title

Gjør en dørklokke stillere

## summary

Sett en X2-sikkerhetskondensator over 12 V-siden på en dørklokketransformator.

## complete

X2-kondensatoren sitter over 12 V-siden på transformatoren. Den slipper bare gjennom noen få milliampere, så klokken endres ikke. De ekte suger opp elektrisk støy. Arbeid aldri på ekte nettspenning: dette er en simulering.

## step:add-the-capacitor

Legg til en **X2-sikkerhetskondensator** på koblingsbrettet. Koble det ene beinet til S1 på transformatoren og det andre beinet til S2. Sett kapasitansen til 1 µF.

## step:run-it

Trykk på **Kjør**. Klokken trekker inn som før. En liten strøm går også gjennom kondensatoren.

## tip:add-the-capacitor

Koble fra transformatoren til et hull i samme kolonne som hvert ben på kondensatoren.

## tip:run-it

Trykk på Kjør og la den gå.

## hint:no-capacitor

Legg til en X2-sikkerhetskondensator på koblingsbrettet og sett den til 1 µF.

## hint:across-secondary

Koble det ene beinet til S1 på transformatoren og det andre beinet til S2.

## hint:bell-silent

Spolen trekker ingen strøm. Kjører kretsen?

## hint:capacitor-idle

Kondensatoren fører ingen strøm ennå. Sjekk Ledningene, og kjør.

## deeper:x2-rating

X2-kondensatorer er laget for å feile trygt over nettspenning: hvis en bryter sammen, åpner den seg i stedet for å ta fyr. De er klassifisert for 275 V AC. Her sitter den på 12 V, der en 1 µF-kondensator slipper gjennom omtrent 4 mA, fordi strømmen er 2π ganger frekvensen, ganger kapasitansen, ganger spenningen.
