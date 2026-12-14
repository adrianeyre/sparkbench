<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4131** to cyfrowy potencjometr. Ma ścieżkę rezystancyjną od P0A do P0B i suwak, P0W, który się po niej przesuwa, tak jak w pokrętle. Płytka przesuwa suwak przez SPI zamiast ręki. Jest 129 położeń: 0 stawia suwak przy P0B, a 128 przy P0A, a na początku jest pośrodku. Cała ścieżka ma 5 kΩ, 10 kΩ, 50 kΩ albo 100 kΩ, zależnie od Ustawienia Rezystancja tej części.

To układ z 8 pinami. CS, SCK i SDI/SDO to jego piny SPI, a VSS i VDD zasilają go napięciem od 1,8 V do 5,5 V. Żeby ustawić suwak, ściągnij CS w stan LOW i wyślij dwa bajty: 0x00, a potem położenie. Pojedynczy bajt 0x04 przesuwa go o krok w górę, a 0x08 o krok w dół. Końce ścieżki muszą zostać między VSS a VDD.

Używaj go tam, gdzie Program ma kręcić pokrętłem: w regulacji głośności, kontraście ekranu albo wzmocnieniu wzmacniacza.
