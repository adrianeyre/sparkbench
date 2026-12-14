<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Czujnik odbiciowy** ma diodę podczerwieni i fototranzystor obok siebie w jednym czarnym bloku, oba patrzą w tę samą stronę. Światło diody dociera do tranzystora tylko przez odbicie od czegoś przed nim. Biała powierzchnia kilka milimetrów dalej odsyła dużo światła; czarna albo daleka bardzo mało.

Ma cztery nóżki: anodę (A) i katodę (K) diody oraz kolektor (C) i emiter (E) tranzystora. Nie ma własnych rezystorów. Włącz rezystor szeregowo z diodą (około 220 Ω przy 5 V) i rezystor podciągający od zasilania do kolektora. Napięcie na kolektorze jest wtedy niskie nad białą powierzchnią i wysokie nad czarną. Najlepiej działa w odległości około 2 do 3 mm od powierzchni.

To czujnik w większości modułów śledzenia linii, używany do podążania za linią, liczenia znaczników na kole i wykrywania papieru w drukarce.
