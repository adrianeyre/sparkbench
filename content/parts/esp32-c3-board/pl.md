<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu ESP32-C3** to maleńka płytka 3,3 V zbudowana wokół układu ESP32-C3. W odróżnieniu od większego ESP32 ma jeden rdzeń procesora RISC-V, Wi-Fi i Bluetooth LE oraz własne USB, a na jednym końcu małą ceramiczną antenę.

Ma 13 pinów GPIO, a GPIO od 0 do 4 mogą odczytywać napięcia analogowe. Przycisk BOOT jest podłączony do GPIO 9, więc Twój Program może go czytać jak przycisk (wciśnięty to LOW). Niebieska dioda LED jest na GPIO 8 i świeci, gdy ten pin jest w stanie LOW. Trzymaj sygnały 5 V z dala od jej pinów.

Używaj jej, w C albo MicroPythonie, do małych urządzeń Wi-Fi, takich jak przycisk dzwonka, który wysyła wiadomość do sieci. W Sparkbench sieć jest udawana, wewnątrz Twojej przeglądarki.
