## title

Zapal linijkę LED

## summary

Linijka LED to dziesięć diod LED w jednej obudowie. Zapal kilka, żeby zrobić wskaźnik poziomu.

## complete

Cztery z dziesięciu segmentów świecą jak wskaźnik na 40%. Każdy segment to osobna dioda LED z własnym rezystorem. Mikrokontroler albo łańcuch komparatorów może zapalać więcej lub mniej segmentów, gdy sygnał rośnie.

## step:add-bar

Dodaj **linijkę LED** w poprzek środka płytki. Połącz wszystkie dziesięć nóżek po stronie **−** (piny 11 do 20) z czarnym przewodem. To katody. Na razie nic się nie świeci.

## step:light-two

Dodaj dwa **rezystory** od czerwonego przewodu do nóżek segmentów **1** i **2** (piny 1 i 2). Naciśnij **Uruchom**. Świecą dwa segmenty.

## step:light-four

Dodaj jeszcze dwa **rezystory** dla segmentów **3** i **4**. Naciśnij **Uruchom**. Świecą cztery segmenty, jak wskaźnik na 40%.

## hint:needs-bar

Przeciągnij linijkę LED z szuflady **Części** na płytkę.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:cathode-not-to-minus

Połącz nóżki katod po stronie − (piny 11 do 20) z czarnym przewodem.

## hint:needs-resistors

Potrzebujesz dwóch rezystorów. Przeciągnij je z szuflady **Części**.

## hint:one-not-joined

Rezystor musi być w tej samej kolumnie co nóżka segmentu 1.

## hint:two-not-joined

Rezystor musi być w tej samej kolumnie co nóżka segmentu 2.

## hint:segment-current

Segmenty nie dostają jeszcze bezpiecznego prądu.

## hint:dark

Prąd nie płynie. Czy każdy rezystor łączy + z nóżką segmentu?

## hint:needs-four

Potrzebujesz w sumie czterech rezystorów.

## hint:three-not-joined

Rezystor musi być w tej samej kolumnie co nóżka segmentu 3.

## hint:four-not-joined

Rezystor musi być w tej samej kolumnie co nóżka segmentu 4.

## hint:more-current

Nowe segmenty nie dostają bezpiecznego prądu.

## hint:more-dark

Nowy segment nie świeci. Czy każdy rezystor łączy + z jego nóżką?

## deeper:ten-leds

Segment n ma anodę na pinie n, a katodę na pinie 21 − n, więc piny biegną w kółko. Każdy segment to osobna dioda LED, więc każdy potrzebuje własnego rezystora. 5 V minus około 2 V zostawia 3 V, a 3 V ÷ 220 Ω to około 14 mA na segment.
