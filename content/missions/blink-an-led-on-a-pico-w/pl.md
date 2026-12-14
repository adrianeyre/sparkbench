## title

Miganie diodą LED na Pico W

## summary

Płytka typu Pico W ma Wi-Fi, a jej własna mała dioda LED jest podłączona do układu Wi-Fi. Podłącz drugą diodę LED do pinu GP15 i patrz, jak świecą na zmianę.

## complete

Obie diody LED świecą na zmianę. Program na Pico W ustawia własną diodę i pin GP15 przeciwnie co pół sekundy. Wbudowana dioda nie ma numeru pinu: siedzi na układzie Wi-Fi, więc MicroPython nazywa ją Pin("LED"). Twoja dioda LED potrzebuje rezystora, bo pin nie potrafi sam ograniczyć swojego prądu.

## step:add-led

Na **Stanowisko** jest **płytka typu Pico W** z załadowanym Programem. Zaznacz ją i przeczytaj Program. Dodaj **rezystor** od pinu **GP15** do długiej nóżki (anody) **diody LED**. Włóż krótką nóżkę diody w kolumnę pinu **GND** płytki. Naciśnij **Podpowiedź**, żeby zobaczyć, gdzie to pasuje.

## step:run

Naciśnij **Uruchom**. Patrz na swoją diodę i małą na płytce. Świecą na zmianę.

## tip:run

Naciśnij **Uruchom** i patrz, jak obie diody LED świecą na zmianę.

## hint:needs-led

Przeciągnij **diodę LED** z szuflady **Części**.

## hint:needs-resistor

Przeciągnij **rezystor** z szuflady **Części**.

## hint:led-not-wired

Rezystor i dioda LED muszą tworzyć jedną drogę od pinu **GP15** płytki do jej pinu **GND**. Długa nóżka diody (anoda) musi być zwrócona do rezystora.

## hint:led-dark

Naciśnij **Uruchom** i poczekaj sekundę. Dioda świeci, gdy płytka trzyma GP15 w stanie wysokim.

## deeper:why-resistor

Pin płytki daje 3,3 V. Czerwona dioda LED zabiera około 2 V, więc rezystor bierze resztę:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

To wystarczająco jasno i bezpiecznie. Pin nie może dać dużo więcej niż 12 mA, więc rezystor chroni też płytkę.
