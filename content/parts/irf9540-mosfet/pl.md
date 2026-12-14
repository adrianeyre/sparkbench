<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF9540** to tranzystor MOSFET z kanałem P. Działa odwrotnie niż tranzystor z kanałem N. Włącza się, gdy jego bramka jest ściągnięta dużo poniżej źródła. Dlatego przełącza stronę + obciążenia, co nazywa się przełączaniem od strony zasilania (high-side).

Ma obudowę TO-220 z metalową blaszką. Gdy napis jest zwrócony do ciebie, a nóżki w dół, nóżki to bramka, dren i źródło. Metalowa blaszka jest połączona z drenem.

Podłącz źródło do +, a obciążenie od drenu do masy. Rezystor od bramki do źródła trzyma go wyłączonym. Ściągnij bramkę o około 10 V niżej, żeby go włączyć.

Pin płytki nie zrobi tego sam, gdy zasilanie jest wyższe niż napięcie samej płytki. Użyj małego tranzystora MOSFET z kanałem N albo tranzystora NPN, żeby ściągnąć bramkę w dół.
