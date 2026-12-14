<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MH-Z19** mierzy dwutlenek węgla (CO₂) światłem podczerwonym (NDIR): CO₂ pochłania jeden kolor podczerwieni, więc im mniej tego światła przejdzie przez jego złotą komorę, tym więcej jest CO₂. Odczytuje od 400 do 5000 ppm. Świeże powietrze na zewnątrz to około 420 ppm; duszna klasa może przekroczyć 1500.

Odpowiada na 9-bajtowe polecenia przez port szeregowy z prędkością 9600 bodów (poziomy 3,3 V, więc działa z płytkami 5 V i 3,3 V), a poziom podaje też przez PWM: w każdym cyklu 1004 ms stan wysoki trwa 2 ms plus 1 ms na każde 5 ppm, odczytywany przez pulseIn. Potrzebuje 5 V i nagrzewa się około minuty, a do tego czasu pokazuje 400 ppm. Przytrzymanie HD w stanie niskim przez 7 sekund ustawia obecny poziom jako 400 ppm.

Nadaje się do mierników CO₂, które mówią, kiedy otworzyć okno w pokoju.
