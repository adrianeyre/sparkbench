## title

Wyślij odczyt pokrętła z ESP32-S3

## summary

Płytka typu ESP32-S3 może połączyć się z Wi-Fi. Podłącz pokrętło do pinu IO4, a płytka wyśle jego odczyt do udawanego serwera.

## complete

Twoja płytka połączyła się z udawanym Wi-Fi i wysłała odczyt pokrętła. Pokrętło to dzielnik napięcia: jego środkowa nóżka daje napięcie od 0 V do 3,3 V, a przetwornik ADC płytki zamienia je na liczbę. Dioda RGB na płytce świeci na zielono, gdy POST się powiedzie. Nic nie opuszcza twojej przeglądarki.

## step:add-knob

**Płytka typu ESP32-S3** jest na stanowisku z wgranym programem. Dodaj **potencjometr** (pokrętło). Jedna skrajna nóżka idzie do pinu **3V3** płytki, a druga do jej pinu **GND**. Środkowa nóżka idzie do pinu **IO4**. Naciśnij **Podpowiedź**, żeby zobaczyć, gdzie.

## step:run

Naciśnij **Uruchom** i otwórz **Monitor sieci**. Poczekaj kilka sekund. Każdy POST niesie odczyt pokrętła.

## tip:run

Naciśnij **Uruchom**, potem otwórz **Monitor sieci** i poczekaj kilka sekund.

## hint:needs-knob

Przeciągnij **potencjometr** z szuflady **Części**.

## hint:knob-not-on-io4

Środkowa nóżka pokrętła musi dzielić kolumnę z pinem **IO4** płytki.

## hint:knob-not-on-3v3

Jedna skrajna nóżka pokrętła musi dzielić kolumnę z pinem **3V3** płytki.

## hint:knob-not-on-gnd

Druga skrajna nóżka musi dzielić kolumnę z pinem **GND** płytki.

## hint:no-post

Naciśnij **Uruchom** i poczekaj kilka sekund. Płytka musi najpierw połączyć się z Wi-Fi.

## deeper:adc-reading

ESP32-S3 ma 12-bitowy ADC, więc odczytuje od 0 do 4095. Gdy pokrętło jest pośrodku, IO4 ma około 1,65 V, więc odczyt to mniej więcej połowa z 4095. Przekręć pokrętło, a następny POST pokaże nową liczbę.
