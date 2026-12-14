<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DAC0808** to 8-bitowy przetwornik cyfrowo-analogowy (DAC). Czyta liczbę od 0 do 255 na pinach od A1 do A8, gdzie A1 to najstarszy bit. Jego pin IOUT pobiera wtedy tyle 256-tych części prądu odniesienia. Prąd odniesienia to prąd, który wpływa do VREF(+) przez rezystor, na przykład 10 kΩ od 5 V daje 0,5 mA.

To układ z 16 pinami. VCC dostaje +5 V, a **VEE** potrzebuje ujemnego zasilania, na przykład −9 V. Dzięki temu IOUT może pracować przy 0 V. IOUT daje prąd, a nie napięcie, więc zwykle zasila wejście − wzmacniacza operacyjnego. Rezystor od wyjścia wzmacniacza z powrotem do tego wejścia zamienia prąd w napięcie: 0,5 mA przez 5 kΩ to 2,5 V.

Płytka może zapisać liczbę na jego ośmiu pinach i dostać stałe napięcie. Zmieniaj liczbę szybko, a zrobi rampy, trójkąty i sinusoidy.
