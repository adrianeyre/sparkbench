<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y0A21** to czujnik odległości na podczerwień. Jedno okienko świeci wiązką podczerwieni, a drugie widzi, gdzie pada odbita plamka, i z kąta wie, jak daleko jest przedmiot. Zamienia to na napięcie na Vo: około 0,4 V przy 80 cm, rosnące do około 2,3 V przy 10 cm i do szczytu około 3,1 V przy 7 cm.

Krzywa nie jest prostą: napięcie mniej więcej odpowiada odwrotności odległości, więc płytka zamienia je z powrotem na centymetry wzorem albo tabelą. Zakres pomiaru to 10 do 80 cm. Bliżej niż około 7 cm napięcie znowu spada, więc bardzo bliski przedmiot wygląda, jakby był dalej. Trzymaj przedmioty poza tym zakresem albo zamontuj czujnik trochę w głębi od krawędzi robota.

Ma trzy piny, Vo, GND i VCC, i działa z około 5 V. Odczytuj Vo przez analogRead. Nadaje się do wykrywania przeszkód przez roboty, jazdy wzdłuż ściany i automatycznych kranów.
