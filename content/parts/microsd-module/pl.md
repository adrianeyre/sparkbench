<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł karty microSD** trzyma kartę microSD, by płytka mogła na niej zapisywać pliki, na przykład dziennik odczytów co kilka sekund. Płytka rozmawia z kartą przez SPI: SCK, MOSI, MISO i CS. Pliki, które zapisujesz, pokazują się w panelu **SD card** w trakcie Uruchomienia, gdzie możesz je czytać lub pobierać.

Siedzi na małej niebieskiej płytce z sześciopinowym złączem: GND, VCC, MISO, MOSI, SCK i CS. Karta potrzebuje 3,3 V, więc płytka ma stabilizator i konwerter poziomów. Podaj na VCC 5 V: przy 3,3 V stabilizator nie nadąża i karta milczy. Piny wejściowe przyjmują sygnały 5 V, a MISO odpowiada napięciem 3,3 V, które płytki 5 V nadal odczytują jako wysokie.

Karta tutaj jest udawana: ma system plików podobny do FAT, który żyje w Uruchomieniu. Naciśnij **Resetuj**, a karta znów jest pusta. Wyjęcie karty lub odcięcie zasilania zachowuje jej pliki. Karta jest zapisywana blokami po 512 bajtów, więc tekst do niej trafia, gdy plik zostanie opróżniony lub zamknięty.
