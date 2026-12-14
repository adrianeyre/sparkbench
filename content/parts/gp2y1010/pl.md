<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y1010** to tani optyczny czujnik pyłu w czarnym pudełku z otworem na wylot. W środku dioda podczerwieni świeci przez otwór, a czujnik światła ustawiony pod kątem łapie światło, które pył rozprasza w jego stronę: im więcej pyłu, tym wyższe napięcie na Vo.

Diodę trzeba błyskać: ustaw LED w stan niski, poczekaj 0,28 ms, odczytaj Vo przez analogRead, a potem pozwól LED wrócić w stan wysoki, mniej więcej co 10 ms. Vo ma około 0,9 V w czystym powietrzu i rośnie o około 0,5 V na każde 0,1 mg/m³ pyłu. Potrzebuje rezystora 150 Ω i kondensatora 220 µF na zasilaniu diody (V-LED), które mają zwykłe płytki przejściowe.

Nadaje się do alarmów pyłowych i sterowania oczyszczaczami powietrza.
