## title

Przylutuj światło do płytki uniwersalnej

## summary

Płytka uniwersalna nie ma ukrytych połączeń. Przylutuj do niej rezystor i diodę LED, połącz ich pola i zapal diodę.

## complete

Twoja dioda LED świeci. Na płytce uniwersalnej nic nie jest połączone, dopóki sam tego nie zrobisz. Lutowane połączenia mocują każdą nóżkę do jej pola. Mostki lutownicze łączą jedno pole z następnym. Prąd popłynął z baterii przez rezystor i diodę LED i z powrotem.

## step:solder-resistor

**Płytka uniwersalna** to płytka z miedzianymi polami. W odróżnieniu od płytki stykowej żadne pola nie są w niej połączone. Czerwony przewód baterii kończy się na polu **b1**. Rezystor stoi na polach **a1** i **a5**.

Zaznacz rezystor i naciśnij **Lutuj**, żeby przymocować obie nóżki. Potem wybierz narzędzie **Mostek lutowniczy** i kliknij pole **b1**, a potem pole **a1**. To łączy czerwony przewód z rezystorem. Naciśnij **Mostek lutowniczy** jeszcze raz, żeby przestać.

## tip:solder-resistor

Zaznacz rezystor, naciśnij **Lutuj**, a potem użyj narzędzia **Mostek lutowniczy**, żeby połączyć pole b1 z polem a1.

## step:join-led

Dioda LED stoi na polach **a6** i **a7**. Jej długa nóżka (anoda) jest na **a6**. Zaznacz diodę LED i naciśnij **Lutuj**. Potem użyj narzędzia **Mostek lutowniczy**, żeby połączyć pole **a5** z polem **a6**. Rezystor zasila teraz diodę LED.

## tip:join-led

Zaznacz diodę LED, naciśnij **Lutuj**, a potem użyj narzędzia **Mostek lutowniczy**, żeby połączyć pole a5 z polem a6.

## step:close-loop

Został jeden przewód: czarny przewód baterii kończy się na polu **b7**. Użyj narzędzia **Mostek lutowniczy**, żeby połączyć pole **a7** z polem **b7**. To zamyka pętlę.

## tip:close-loop

Użyj narzędzia **Mostek lutowniczy**, żeby połączyć pole a7 z polem b7.

## step:run-it

Naciśnij **Uruchom**. Dioda LED powinna świecić. Dioda LED dobrze się czuje przy prądzie od 5 do 20 mA.

## tip:run-it

Naciśnij **Uruchom**. Jeśli nie świeci, sprawdź, czy każda nóżka jest przylutowana.

## hint:resistor-not-joined

Czerwony przewód musi dotrzeć do rezystora. Przylutuj obie nóżki rezystora, a potem zrób mostek od pola b1 do pola a1.

## hint:led-not-joined

Rezystor i dioda LED muszą być połączone. Przylutuj nóżki diody LED, a potem zrób mostek od pola a5 do pola a6.

## hint:loop-not-closed

Pętla nie jest jeszcze zamknięta. Zrób mostek od pola a7 do pola b7 i sprawdź, czy krótka nóżka diody LED jest przylutowana.

## hint:led-current

Prąd przez diodę LED nie jest jeszcze w bezpiecznym zakresie.

## hint:led-dark

Prawie żaden prąd nie płynie. Naciśnij **Uruchom** i sprawdź, czy każda nóżka jest przylutowana.

## hint:too-bright

Płynie za dużo prądu. Zaznacz rezystor i wybierz większą wartość, na przykład 470 Ω.

## deeper:why-solder

Na płytce stykowej sprężyste zaciski trzymają każdą nóżkę i łączą otwory w pasek. To szybkie, ale nietrwałe. Na płytce uniwersalnej stopiony lut jest zarówno klejem, jak i przewodem. Lutowane połączenie trzyma nóżkę przy jej polu na stałe, a mostek przenosi prąd z jednego pola na następne.

Lut to mieszanina metali, która topi się w niskiej temperaturze. Płynie po miedzi i twardnieje. Dobre połączenie jest błyszczące. Matowe, grudkowate może nie przewodzić prądu i nazywa się zimnym lutem.
