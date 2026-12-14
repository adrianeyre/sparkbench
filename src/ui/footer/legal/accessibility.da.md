# Tilgængelighedserklæring

_Sidst gennemgået: december 2026_

## Overensstemmelse

Sparkbench er bygget til at opfylde **Web Content Accessibility Guidelines (WCAG) 2.2 på niveau AA**.

## Hvad vi har gjort

- **Tastaturadgang**: alle knapper, menuer og dialogbokse kan bruges med tastaturet alene, med en tydelig fokusramme, der aldrig skjules bag andet indhold. Et link, "Gå til værkbænken", starter hver side.
- **3D-værkbænken**: du kan placere, vælge, flytte og forbinde komponenter med tastaturet, og kredsløbets dele er opført ved siden af værkbænken, så intet afhænger af en mus eller af at trække. En diagramvisning viser det samme kredsløb i 2D.
- **Skærmlæsere**: hver side har sin egen titel, én hovedoverskrift og mærkede områder; alle kontroller har et navn, og ændringer som simuleringsresultater, fejl og gemt arbejde annonceres, efterhånden som de sker.
- **Farve og kontrast**: tekst har mindst 4,5:1 kontrast til baggrunden, og kontroller, ikoner og fokusrammer mindst 3:1, både i lyst og mørkt tema. Intet vises kun med farve.
- **Temaer**: Sparkbench følger din enheds lyse eller mørke indstilling og respekterer Windows' kontrasttemaer.
- **Bevægelse**: animationer er korte og slås fra, når din enhed beder om reduceret bevægelse.
- **Zoom og tilpasning**: siderne tilpasser sig smalle skærme og ved zoom til 400 %, og tekstafstand kan ændres uden at miste indhold.
- **Målstørrelser**: alle kontroller er mindst 24 gange 24 pixels og mindst 44 gange 44 på touchskærme.
- **Sprog**: sidens sprog er angivet for skærmlæsere og følger dit valg af engelsk, tysk, fransk, spansk, portugisisk (Brasilien), italiensk, hollandsk, polsk, tyrkisk, indonesisk, svensk, dansk, norsk (bokmål) eller walisisk.
- **Tjekket automatisk**: hver sektion og dialogboks tjekkes med tilgængelighedsmotoren axe-core mod WCAG 2.2 A og AA, i lyst og mørkt tema, af end-to-end-testene, og tastaturbrug tjekkes i en rigtig browser.

## Kendte begrænsninger

- 3D-værkbænken kræver en browser med WebGPU eller WebGL 2. Uden den siger værkbænken det, og lektionerne, quizzerne og biblioteket virker stadig.
- Selve 3D-scenen er et billede for skærmlæsere: det, der er i den, læses i stedet fra komponentlisten, egenskabspanelet og diagrammet.

## Feedback

Hvis noget er svært at bruge, så [opret en issue på GitHub](https://github.com/adrianeyre/sparkbench/issues) og skriv, hvad du forsøgte at gøre, og med hvilken browser og hvilket hjælpemiddel. Vi sigter mod at svare inden for 5 hverdage.
