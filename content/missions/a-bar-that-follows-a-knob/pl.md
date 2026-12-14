## title

Pasek, który podąża za pokrętłem

## summary

Pasek z 8 adresowalnych diod LED tworzy wykres słupkowy. Im dalej obrócisz pokrętło, tym więcej diod LED się świeci.

## complete

Pasek podąża za pokrętłem. Taśma to długi łańcuch diod LED na jednym przewodzie danych. Dłuższe taśmy działają tak samo, ale potrzebują dużo więcej prądu z zasilania.

## step:add-strip

Zasilacz USB podaje 5 V na czerwoną szynę, a pokrętło jest już podłączone do **A0**. Płytka ma Program w **C**, który zapala pasek. Zaznacz płytkę, żeby go przeczytać.

Dodaj **taśmę LED RGB** z **rezystorem 330 Ω** od **D6** do jej **DIN**. Dodaj **kondensator 1000 µF** między szynami. Podłącz **VCC** taśmy do **+**, a **GND** do **−**.

## step:turn-it

Naciśnij **Uruchom**. Przy pokrętle na środku świeci mniej więcej połowa diod LED w zielonym pasku. Kręć pokrętłem w górę i w dół: pasek rośnie i maleje.

## tip:turn-it

Naciśnij **Uruchom**, a potem pokręć pokrętłem.

## hint:needs-strip

Przeciągnij **taśmę LED RGB** z szuflady **Części**.

## hint:strip-not-powered

Taśma potrzebuje **VCC** na czerwonej szynie **+** i **GND** na niebieskiej szynie **−**.

## hint:needs-capacitor

Dodaj **kondensator 1000 µF** między szynami: **+** do **+**, **−** do **−**.

## hint:strip-dark

Świeci za mało diod LED. Sprawdź, czy środkowy pin pokrętła idzie do **A0**. Sprawdź, czy **rezystor 330 Ω** biegnie od **D6** do **DIN**, a nie do **DOUT**.

## deeper:current

Każda dioda LED może pobierać około 60 mA przy pełnej bieli. Osiem diod LED mogłoby pobierać prawie pół ampera, a taśma z 60 diodami LED nawet 3,6 A. Program ustawia niską jasność, a długie taśmy potrzebują własnego zasilacza, nie płytki.
