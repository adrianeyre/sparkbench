<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Black Pill** to szybka płytka 3,3 V zbudowana wokół STM32F411, układu ARM Cortex-M4 pracującego z częstotliwością 100 MHz. Wygląda jak płytka typu Blue Pill, ale ma gniazdo USB-C, więcej pamięci i przycisk użytkownika z napisem KEY.

Jej piny są nazwane według portu, na przykład PA0 i PB7. Piny oznaczone FT wytrzymują 5 V, a pozostałe nie. Niebieska dioda LED na PC13 świeci, gdy pin jest w stanie LOW, a przycisk KEY jest podłączony do PA0.

Działa w C albo MicroPythonie, gdzie piny mają nazwy takie jak „C13” albo „A0”.
