<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Wyświetlacz 16-segmentowy** pokazuje jeden znak za pomocą szesnastu diod LED w kształcie kresek i kropki. Oprócz obrysu cyfry 7-segmentowej (z górną, dolną i środkową kreską podzieloną na dwie) ma sześć kresek wewnętrznych: trzy idące w górę od środka i trzy w dół.

Dzięki nim może rysować litery, a nie tylko cyfry, tak jak litery na starym szyldzie.

W tej wersji ze wspólną katodą wszystkie katody diod są połączone z pinem COM. Podłącz COM do 0 V i ustaw każdy pin segmentu w stan wysoki przez własny rezystor. Kilka takich wyświetlaczy można multipleksować, po jednym znaku naraz, jak wyświetlacz 4-cyfrowy.

Używa się go do pokazywania liter i krótkich słów.
