<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pilot IR** to mały ręczny pilot z 21 klawiszami. Zasila go bateria guzikowa w środku, a dioda podczerwieni na końcu wysyła światło. Leży na Stanowisku obok płytki stykowej i niczego nie trzeba do niego podłączać.

Przytrzymaj klawisz podczas Uruchomienia, a pilot wyśle **komunikat IR** tego klawisza w kodzie NEC. Komunikat niesie Ustawienie **Adres** pilota (0, dopóki go nie zmienisz) i polecenie klawisza. Jeśli nadal trzymasz, co 108 ms wysyła krótki kod powtarzania, aż puścisz. Słyszy go każdy niezasłonięty odbiornik IR.

Możesz klikać lub dotykać klawiszy albo używać klawiatury, gdy pilot jest zaznaczony. Cyfry to od 0 do 9, a pozostałe klawisze mają litery: najedź na klawisz, żeby zobaczyć jego skrót.

Każdy klawisz wysyła własny numer polecenia, tak samo jak w popularnym pilocie z zestawów. Power to 0x45, Mode 0x46, a Mute 0x47. Zmniejszenie głośności to 0x44, Up 0x40, a zwiększenie głośności 0x43. Left to 0x07, OK 0x15, a Right 0x09. Down to 0x19, a Back 0x0D. Cyfry to 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 i 9 = 0x4A.

Użyj go do wybierania kolorów lampy, kierowania robotem albo poruszania się po menu na ekranie.
