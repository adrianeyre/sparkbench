# Toegankelijkheidsverklaring

_Laatst beoordeeld: december 2026_

## Conformiteitsstatus

Sparkbench is gebouwd om te voldoen aan de **Web Content Accessibility Guidelines (WCAG) 2.2 op niveau AA**.

## Wat we hebben gedaan

- **Toegang via het toetsenbord**: elk bedieningselement, menu en dialoogvenster werkt met alleen een toetsenbord, met een duidelijke focusrand die nooit achter andere inhoud verdwijnt. Een link "Ga naar de werkbank" begint elke pagina.
- **De 3D-werkbank**: je kunt componenten plaatsen, selecteren, verplaatsen en bedraden met het toetsenbord, en de onderdelen van de schakeling staan naast de werkbank in een lijst, zodat niets afhangt van een muis of van slepen. Een schemaweergave toont dezelfde schakeling in 2D.
- **Schermlezers**: elke pagina heeft een eigen titel, één hoofdkop en benoemde oriëntatiepunten; elk bedieningselement heeft een naam en wijzigingen zoals simulatieresultaten, fouten en opgeslagen werk worden aangekondigd op het moment dat ze gebeuren.
- **Kleur en contrast**: tekst heeft een contrast van minstens 4,5:1 met de achtergrond, en bedieningselementen, pictogrammen en focusranden minstens 3:1, in lichte en donkere thema's. Niets wordt alleen met kleur weergegeven.
- **Thema's**: Sparkbench volgt de lichte of donkere instelling van je apparaat en respecteert de contrastthema's van Windows.
- **Beweging**: animaties zijn kort en worden uitgeschakeld als je apparaat om minder beweging vraagt.
- **Zoomen en herschikken**: pagina's schikken zich opnieuw op smalle schermen en bij zoomen tot 400%, en de tekstafstand kan worden aangepast zonder dat inhoud verloren gaat.
- **Afmetingen van aanraakdoelen**: elk bedieningselement is minstens 24 bij 24 pixels, en minstens 44 bij 44 op aanraakschermen.
- **Talen**: de taal van de pagina wordt ingesteld voor schermlezers en volgt je keuze uit Engels, Duits, Frans, Spaans, Portugees (Brazilië), Italiaans, Nederlands, Pools, Turks, Indonesisch, Zweeds, Deens, Noors (Bokmål) en Welsh.
- **Automatisch gecontroleerd**: elke sectie en elk dialoogvenster wordt door de end-to-end-tests gecontroleerd met de toegankelijkheidsengine axe-core, aan de hand van WCAG 2.2 A en AA, in licht en donker, en het gebruik van het toetsenbord wordt in een echte browser gecontroleerd.

## Bekende beperkingen

- De 3D-werkbank heeft een browser met WebGPU of WebGL 2 nodig. Zonder die ondersteuning meldt de werkbank dat, en werken de lessen, quizzen en de bibliotheek nog steeds.
- De 3D-scène zelf is voor schermlezers een afbeelding: wat erin zit, wordt in plaats daarvan voorgelezen uit de componentenlijst, het eigenschappenpaneel en het schema.

## Feedback

Als iets moeilijk te gebruiken is, [open dan een issue op GitHub](https://github.com/adrianeyre/sparkbench/issues) en vertel wat je probeerde te doen, en met welke browser en ondersteunende technologie. We streven ernaar binnen 5 werkdagen te reageren.
