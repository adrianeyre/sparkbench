<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Graficzny wyświetlacz LCD** pokazuje 128 na 64 ciemne piksele na jasnym, podświetlanym panelu. Jego sterownik ST7920 może rozmawiać ośmioma równoległymi przewodami danych albo szeregowo tylko trzema.

W trybie szeregowym połącz **PSB** z 0 V. Wtedy **RS** staje się wyborem układu (stan wysoki, żeby słuchał), **R/W** przenosi dane, a **E** jest zegarem. Jeśli PSB zostanie niepodłączony, rezystor podciągający na płytce trzyma ekran w trybie równoległym i ekran nie reaguje na przewody szeregowe.

Zasilaj go z 5 V na VDD i VSS, a podświetlenie zapal przez BLA (+) i BLK (−). Biblioteka U8g2 rysuje obraz w pamięci, a potem wysyła go cały naraz.

Używa się go do menu, wykresów i dużego, czytelnego tekstu.
