<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu ESP32-CAM** to płytka Wi-Fi z ESP32 na 3,3 V z małą kamerą na wierzchu. Podczas Uruchomienia wybierasz obraz przed kamerą, a Twój Program w MicroPythonie odczytuje go modułem `camera`, na przykład żeby zauważyć, kiedy coś się zmienia.

Ma bardzo jasną białą diodę LED lampy błyskowej na GPIO 4 i gniazdo karty microSD. Gniazdo karty używa GPIO 2, 4 i od 12 do 15, więc te piny są zajęte, gdy karta jest w użyciu. Nie ma własnego gniazda USB: prawdziwą płytkę programuje się przez przejściówkę USB–UART na pinach U0T i U0R.

Używaj jej do projektów z kamerą: włączania światła, gdy ktoś się pojawi, albo wysyłania wiadomości przez Wi-Fi. W Sparkbench sieć jest udawana, wewnątrz Twojej przeglądarki.
