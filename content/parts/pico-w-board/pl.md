<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Pico W** to płytka w stylu Pico z dodanym Wi-Fi. Ma ten sam układ RP2040, te same 40 pinów w tej samej kolejności i tę samą logikę 3,3 V, plus układ Wi-Fi pod małą metalową puszką, z anteną wydrukowaną na końcu płytki.

Jej własna dioda LED jest podłączona do układu Wi-Fi, a nie do RP2040. W MicroPythonie zapalasz ją przez `Pin("LED")`; `Pin(25)` nie robi nic widocznego. Trzymaj sygnały 5 V z dala od jej pinów.

Użyj jej do projektów w MicroPythonie lub C, które rozmawiają przez Wi-Fi: wysyłania odczytów z czujników na serwer i odczytywania ich z powrotem na innej płytce. W Sparkbench sieć jest udawana, wewnątrz Twojej przeglądarki.
