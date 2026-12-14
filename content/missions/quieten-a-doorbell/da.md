## title

Gør en dørklokke mere stille

## summary

Sæt en X2-sikkerhedskondensator henover 12 V-siden af en dørklokketransformer.

## complete

X2-kondensatoren sidder henover transformerens 12 V-side. Den lader kun nogle få milliampere passere, så klokken ændrer sig ikke. De rigtige opsuger elektrisk støj. Arbejd aldrig på rigtig lysnetsspænding: det her er en simulation.

## step:add-the-capacitor

Tilføj en **X2-sikkerhedskondensator** på fumlebrættet. Forbind det ene ben til transformerens S1 og det andet ben til dens S2. Sæt dens kapacitans til 1 µF.

## step:run-it

Tryk på **Kør**. Klokken trækker ind som før. En lille strøm løber også gennem kondensatoren.

## tip:add-the-capacitor

Forbind fra transformeren til et hul i samme kolonne som hvert ben på kondensatoren.

## tip:run-it

Tryk på Kør og lad den køre.

## hint:no-capacitor

Tilføj en X2-sikkerhedskondensator til fumlebrættet og sæt den til 1 µF.

## hint:across-secondary

Forbind det ene ben til transformerens S1 og det andet ben til dens S2.

## hint:bell-silent

Spolen trækker ikke strøm. Kører kredsløbet?

## hint:capacitor-idle

Kondensatoren fører ingen strøm endnu. Tjek dens Ledninger, og kør så.

## deeper:x2-rating

X2-kondensatorer er lavet til at svigte sikkert henover lysnettet: hvis en bryder sammen, åbner den i stedet for at gå i brand. De er klassificeret til 275 V AC. Her sidder den på 12 V, hvor en 1 µF-kondensator lader omkring 4 mA passere, fordi strømmen er 2π gange frekvensen, gange kapacitansen, gange spændingen.
