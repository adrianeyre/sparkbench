## title

Een detectormodule kiezen

## summary

Een vlam-, lijn-, IR-obstakel- of reedmodule trekt zijn OUT-pin laag als hij iets voelt. Laat er een led mee branden.

## complete

Je detector werkt. De module houdt OUT hoog zolang hij niets voelt, dus de led heeft geen stroom. Als hij iets voelt, trekt hij OUT laag. Dan kan de stroom van de rode draad door de weerstand en de led naar de module lopen. Een vlamsensormodule, een lijnvolgsensor, een IR-obstakelsensor en een reedschakelaarmodule werken allemaal zo. De gas-, warmte-, water-, licht- en aanraakmodules werken andersom.

## step:add-module

Voeg een **detectormodule** toe. Een **Vlamsensormodule** is een goede keuze. Een **Lijnvolgsensor**, een **IR-obstakelsensor** of een **Reedschakelaarmodule** werkt hetzelfde. Zijn VCC gaat naast de rode draad, zijn GND naast de zwarte draad en zijn OUT naast het korte pootje van de led. Druk op **Start**. Hij voelt niets, dus de led blijft donker.

## step:sense-something

Selecteer de module en zet de **Afstand tot obstakel** omlaag naar 10 cm, alsof er een vlam dichtbij is. De module trekt OUT laag en de led gaat branden.

## tip:sense-something

Selecteer de module en verander dan zijn prikkel terwijl de schakeling draait. Schuif bij een vlamsensor de **Afstand tot obstakel** omlaag.

## hint:needs-module

Sleep een **detectormodule** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:vcc-not-to-plus

De VCC van de module moet in dezelfde kolom zitten als de rode draad.

## hint:gnd-not-to-minus

De GND van de module moet in dezelfde kolom zitten als de zwarte draad.

## hint:out-not-to-led

De OUT van de module moet in dezelfde kolom zitten als het korte pootje van de led.

## hint:led-dark

De led brandt, maar de module voelt niets. Controleer of het korte pootje van de led op OUT zit en niet op de zwarte draad.

## hint:led-lit-early

De led brandt, maar de module voelt niets. Controleer of het korte pootje van de led op OUT zit en niet op de zwarte draad.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:senses-nothing

De led is nog donker. Selecteer de module en zet de **Afstand tot obstakel** omlaag naar 10 cm.

## deeper:open-collector-style

Elke module heeft een kleine weerstand die OUT hoog houdt, en een schakelaar die OUT met massa verbindt als hij iets voelt. De led zit tussen de rode draad en OUT, dus hij brandt alleen als de schakelaar OUT omlaag trekt. De gas-, warmte-, water-, licht- en aanraakmodules doen het omgekeerde. Ze houden OUT in rust laag en duwen het hoog als ze iets voelen. Bij die zit de led tussen OUT en de zwarte draad.
