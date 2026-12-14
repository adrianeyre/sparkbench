<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4026** to licznik dziesiętny, który sam steruje wyświetlaczem 7-segmentowym. Połącz jego wyjścia a do g z wyświetlaczem o wspólnej katodzie.

Za każdym razem, gdy CLK przechodzi ze stanu niskiego w wysoki, zwiększa liczbę o jeden i pokazuje nową cyfrę. Po 9 znów pokazuje 0.

DEI musi być w stanie wysokim, żeby wyświetlacz świecił. CO przechodzi w stan wysoki przy przejściu z 9 na 0, więc może taktować układ następnej cyfry. Stan wysoki na RST ustawia go na 0.

To układ CMOS, który działa od 3 V do 15 V. Jego wyjścia są słabe, więc wyświetlacz świeci przyciemniony, ale nie potrzebuje rezystorów.
