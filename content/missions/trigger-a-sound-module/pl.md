## title

Wyzwól moduł dźwiękowy

## summary

Niektóre moduły czekają na wyzwolenie. Naciśnięcie przycisku sprawia, że moduł efektów dźwiękowych albo perkusja zagra raz.

## complete

Moduł gra raz, gdy naciśniesz przycisk. Dopóki przycisk jest puszczony, słaby rezystor wewnątrz modułu utrzymuje TRIG na 0 V. Naciśnięcie przycisku łączy TRIG z +, więc przechodzi w stan wysoki, a moduł zaczyna swój dźwięk. Dzwonek do drzwi, perkusja, pad stopy perkusyjnej i moduł lasera działają tak samo.

## step:add-module

Dodaj **wyzwalany moduł dźwiękowy**. **Moduł efektów dźwiękowych** to dobry początek. **Dzwonek do drzwi**, **Moduł perkusji**, **Pad stopy perkusyjnej** lub **Moduł dźwięku lasera** też się nada. Jego nóżka VCC idzie do czerwonego przewodu, a nóżka GND do czarnego. Na razie zostaw jego nóżkę TRIG w osobnej kolumnie.

## step:add-button

Dodaj **przycisk** od czerwonego przewodu do nóżki TRIG modułu. Wciśnij **Uruchom**, potem zaznacz przycisk i użyj **Wciśnij i przytrzymaj**.

## hint:needs-module

Przeciągnij **wyzwalany moduł dźwiękowy** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:module-power

Nóżka VCC modułu musi być w jednej kolumnie z czerwonym przewodem.

## hint:module-ground

Nóżka GND modułu musi być w jednej kolumnie z czarnym przewodem.

## hint:needs-button

Przeciągnij **przycisk** z szuflady **Części**.

## hint:trigger-low

Wyzwalacz jest nadal w stanie niskim. Przytrzymaj przycisk za pomocą **Wciśnij i przytrzymaj** i sprawdź, czy łączy + z nóżką TRIG.

## deeper:edge-trigger

Te moduły startują na zboczu narastającym, w chwili, gdy TRIG przechodzi ze stanu niskiego w wysoki. Potem grają do końca, nawet jeśli od razu puścisz. Słaby rezystor w środku utrzymuje TRIG na 0 V, więc wejście nigdy nie jest niepodłączone i moduł nigdy nie gra sam z siebie.
