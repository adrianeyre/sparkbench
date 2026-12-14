<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS1307** to zegar czasu rzeczywistego: układ, który zlicza sekundy, minuty, godziny, dni, miesiące i lata i podaje płytce datę i godzinę przez I2C pod adresem 0x68. Własny zegar płytki za każdym włączeniem zaczyna od zera. Ten działa dalej.

Siedzi na małej niebieskiej płytce z uchwytem na baterię pastylkową CR2032. Gdy zasilanie płytki jest włączone, zegar działa z VCC. Gdy zasilanie zniknie, kontynuuje z baterii, więc po ponownym włączeniu czas nadal jest dobry. Wyjmij baterię (wyłącz **Bateria pastylkowa włożona**), a czas przepada przy każdej utracie zasilania: zegar startuje od nowa, zatrzymany, 1 stycznia 2000, dopóki Program go nie ustawi.

W symulatorze zegar startuje od prawdziwej daty i godziny, gdy zaczyna się Uruchomienie, i liczy w tempie Uruchomienia. Jego pin SQW może dawać przebieg prostokątny, 1 Hz dla migającego dwukropka na tarczy zegara. Potrzebuje około 5 V: poniżej 1,25 razy napięcia jego baterii 3 V (około 3,75 V) przełącza się na baterię i przestaje odpowiadać, więc zasilanie 3,3 V nie wystarczy.

Nadaje się do zegarów, timerów i rejestratorów danych, które muszą pamiętać czas po odłączeniu zasilania.
