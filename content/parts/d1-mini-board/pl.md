<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu D1 mini** to mała płytka Wi-Fi z ESP8266, mniej więcej wielkości znaczka pocztowego. Układ Wi-Fi i jego pamięć flash siedzą pod metalową osłonką na samej płytce. Pracuje na 3,3 V, ma piny od D0 do D8, jedno wejście analogowe (A0) oraz piny 5 V i 3,3 V dla reszty Twojego obwodu.

Niebieska dioda LED jest na D4 i świeci, gdy ten pin jest w stanie LOW. Programujesz ją w C albo MicroPythonie. Żeby oszczędzać baterię, może przejść w głęboki sen, ale obudzi się tylko wtedy, gdy połączysz D0 z RST: gdy sen się kończy, D0 daje impuls LOW i resetuje płytkę.

Używaj jej do czujników Wi-Fi, które budzą się, wysyłają odczyt i znowu zasypiają. W Sparkbench sieć jest udawana, wewnątrz Twojej przeglądarki.
