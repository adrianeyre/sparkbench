<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Czujnik pulsu** to mały okrągły krążek z zieloną diodą LED i czujnikiem światła obok siebie. Przyciśnij do niego opuszek palca, a zielone światło wpadnie w skórę; przy każdym uderzeniu serca krew w palcu trochę napływa i pochłania więcej światła, więc mniej wraca do czujnika.

Jego przewód sygnałowy (S) daje napięcie analogowe, które bez palca ma połowę zasilania, a gdy palec jest na miejscu, rośnie i spada o około jedną trzecią zasilania: szybki wzrost przy każdym uderzeniu, wolniejszy spadek i mały garb (wcięcie dykrotyczne), gdy zamyka się zastawka serca. Podłącza się go trzema przewodami: S, + (od 3 do 5 V) i −. Odczytuj S przez analogRead około 50 razy na sekundę i licz szczyty, żeby obliczyć uderzenia na minutę.

Nadaje się do pulsometrów i projektów fitness. Służy tylko do nauki, nie do celów medycznych.
