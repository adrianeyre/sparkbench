## title

Wysyłanie sygnałów

## summary

Jedna płytka wysyła wiadomość w błyskach światła podczerwonego, a druga ją odczytuje.

## overview

Pilot do telewizora nie ma przewodu do telewizora. Wysyła swoją wiadomość jako błyski **światła podczerwonego**. Ty go nie widzisz, ale telewizor tak.

Błyski nie są przypadkowe. Tworzą wzór krótkich i długich przerw. To jest kod. Nadajnik tworzy kod, a odbiornik odczytuje go z powrotem. Oba muszą się zgadzać co do kodu. Piloty często używają kodu o nazwie **NEC**.

Odbiornik to mała część z czujnikiem i układem w jednym. Ignoruje stałe światło i nasłuchuje wzoru. Czysty wynik wysyła na pin płytki.

## components

- **Bateria**: 9 V, dla obu płytek.
- **Płytka nadawcza**: mikrokontroler z Programem. Wysyła klawisze 1, 2 i 3, jeden na sekundę.
- **Rezystor**: 220 Ω, żeby dioda podczerwieni była bezpieczna.
- **Dioda podczerwieni**: wysyła błyski.
- **Odbiornik IR**: odczytuje błyski.
- **Płytka odbiorcza**: drugi mikrokontroler. Jego Program odczytuje każdą wiadomość i przełącza diodę LED.
- **Dioda LED i rezystor**: żółta, z 330 Ω.

## circuit

Naciśnij **Uruchom** i otwórz **Monitor szeregowy** płytki odbiorczej. Raz na sekundę pokazuje nowy klawisz: 12, 24 i 94.

Za każdym razem żółta dioda LED się przełącza. Żaden Przewód nie łączy sygnałów obu płytek. Wiadomość pokonuje przerwę jako światło.

Zaznacz każdą płytkę, żeby przeczytać jej Program. Włóż diodę podczerwieni odwrotnie, a nic nie przejdzie.

## maths

Na diodzie podczerwieni jest około 1,2 V. Rezystor bierze resztę z pinu 5 V:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Kod jest wysyłany z częstotliwością około 38 000 błysków na sekundę. To jest **nośna**. Odbiornik nasłuchuje tylko tej częstotliwości. Dlatego lampa ani słońce go nie oszukają.

Wiadomość NEC ma 32 bity. Każdy bit trwa około 1,1 do 2,2 ms. Jedna wiadomość trwa więc około {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Światło to tylko jeden ze sposobów wysyłania sygnału. Dwie płytki mogą też rozmawiać przewodami. To jest transmisja **szeregowa**, z jednym przewodem na każdy kierunek. Radio robi to bez przewodów i bez widoczności. Wszystkie robią to samo. Nadajnik zamienia wiadomość we wzór, a odbiornik zamienia wzór z powrotem w wiadomość.
