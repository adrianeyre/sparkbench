<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **relä** är en brytare som styrs av en elektromagnet. Det här har en 12 V-spole: när ungefär 12 V ligger över spolen drar den över en metallarm och brytaren växlar.

Det är en liten låda med två spolstift och tre brytarstift: COM (gemensam), NO (normalt öppen) och NC (normalt sluten). COM är kopplad till NC när spolen är av och till NO när den är på. Spolen behöver mer ström än en chippinne kan ge, så driv den via en transistor, med en diod över spolen för att fånga toppen när den stängs av.

Använd det för att låta en 12 V-krets koppla en separat, större last.
