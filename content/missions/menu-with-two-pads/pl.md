## title

Menu z dwoma panelami

## summary

Przełącznik 5-kierunkowy zajmuje jeden pin na każdy kierunek. Klawiatura AD wkłada pięć przycisków na jeden pin analogowy.

## complete

Płytka podała nazwę każdego przycisku, który wcisnąłeś. Przełącznik 5-kierunkowy potrzebował pięciu pinów i wspólnego przewodu. Klawiatura AD potrzebowała tylko jednego pinu: każdy przycisk daje własne napięcie, a płytka rozpoznaje je po odczycie.

## step:add-ad

**Mikrokontroler** z żółtą diodą LED jest już gotowy. Dodaj **Klawiaturę AD**. Podłącz jej pin OUT do pinu A0 płytki, pin **+** do pinu 5V, a pin GND do czarnego przewodu. Naciśnij **Uruchom**, zaznacz klawiaturę i naciśnij **Przycisk 3**.

## step:add-nav

Dodaj **Przełącznik nawigacyjny 5-kierunkowy**. Podłącz jego pin COM do czarnego przewodu. Podłącz jego piny UP, DWN, LFT, RHT i MID do pinów 2, 3, 4, 5 i 6 płytki. Naciśnij **Uruchom**, zaznacz przełącznik i użyj **Pchnij w górę**.

## hint:needs-ad

Przeciągnij **Klawiaturę AD** z szuflady **Części** na stanowisko.

## hint:out-not-on-a0

Pin OUT klawiatury musi łączyć się z pinem A0 płytki.

## hint:vcc-not-on-5v

Pin + klawiatury musi łączyć się z pinem 5V płytki.

## hint:ad-gnd-not-to-minus

Pin GND klawiatury musi łączyć się z czarnym przewodem.

## hint:button-not-seen

Płytka nie zobaczyła „Button 3”. Naciśnij **Uruchom**, potem zaznacz klawiaturę i naciśnij **Przycisk 3**.

## hint:needs-nav

Przeciągnij **Przełącznik nawigacyjny 5-kierunkowy** z szuflady **Części** na stanowisko.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:com-not-to-minus

Pin COM przełącznika musi łączyć się z czarnym przewodem.

## hint:up-not-on-pin

Pin UP przełącznika musi łączyć się z pinem 2 płytki.

## hint:mid-not-on-pin

Pin MID przełącznika musi łączyć się z pinem 6 płytki.

## hint:up-not-seen

Płytka nie zobaczyła „Up”. Naciśnij **Uruchom**, potem zaznacz przełącznik i użyj **Pchnij w górę**.

## deeper:ladder-of-voltages

Wewnątrz klawiatury AD jest szereg rezystorów między zasilaniem a pinem OUT. Każdy przycisk bierze napięcie z innego miejsca szeregu, więc każdy daje własne napięcie. Jeden pin analogowy rozróżni pięć przycisków. Ceną jest to, że dwa przyciski wciśnięte razem dają zmieszany odczyt.
