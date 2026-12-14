<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Czujnik mętności** mówi, jak mętna jest woda. W jego przezroczystej sondzie dioda podczerwieni świeci przez szczelinę na fototranzystor: muł i cząstki w wodzie zasłaniają światło, więc mniej go przechodzi.

Jego trzy piny to OUT, VCC (5 V) i GND. OUT ma około 4,2 V w czystej wodzie (0 NTU) i spada do około 2,6 V przy 3000 NTU, wzdłuż krzywej NTU = −1120,4 V² + 5742,3 V − 4352,9. Podłącz OUT do pinu analogowego. Przy niższym zasilaniu napięcia maleją razem z nim.

Ustaw **Mętność wody** w NTU podczas Uruchomienia: woda z płukania w zmywarce i błotniste stawy dają setki do tysięcy.
