## title

Słuchanie przez słuchawki

## summary

Słuchawki są tak czułe, że wystarczy słaby sygnał. Rezystor chroni układ 555.

## complete

Słyszysz dźwięk w słuchawkach. Rezystor 1 kΩ utrzymuje niski prąd, około 5 mA, co w zupełności wystarcza dla cewki słuchawek 16 Ω. Brzęczyk przy tak małym prądzie milczałby. Tak lekka cewka wydaje dźwięk nawet po małym pchnięciu.

## step:add-resistor

Układ czasowy 555 jest gotowy i gra dźwięk. Dodaj **rezystor** od wyjścia układu (pin 3) do wolnej kolumny. Jego wartość 1 kΩ jest w sam raz.

## step:add-phones

Dodaj **słuchawki** od wolnej nóżki rezystora do szyny −. **Słuchawka douszna** też się nada. Nóżka + idzie do rezystora. Wciśnij **Uruchom**.

## hint:needs-resistor

Przeciągnij **rezystor** z szuflady **Części**. Jego wartość to 1 kΩ.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:resistor-not-on-output

Jedna nóżka rezystora musi być w jednej kolumnie z wyjściem układu czasowego, pinem 3.

## hint:needs-phones

Przeciągnij **słuchawki** lub **słuchawkę** z szuflady **Części**.

## hint:phones-not-in-chain

Łańcuch musi iść tak: pin 3, rezystor, nóżka + słuchawek, nóżka − słuchawek, szyna −.

## hint:keep-running

Pozwól obwodowi działać trochę dłużej.

## hint:no-sound

Prawie nie płynie prąd. Sprawdź nóżki słuchawek i rezystor.

## hint:stuck-on

Prąd płynie cały czas. Sprawdź, czy układ czasowy ma swój kondensator.

## deeper:sensitive-coil

Słuchawki mają 16 Ω, a słuchawka douszna około 32 Ω. Z rezystorem 1 kΩ prąd wynosi

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Napięcie na słuchawkach to tylko około 70 mV. Tak lekka cewka porusza maleńką membranę, a to wszystko, czego potrzebuje twoje ucho.
