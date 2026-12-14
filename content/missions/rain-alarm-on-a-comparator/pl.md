## title

Alarm deszczowy na komparatorze

## summary

Komparator obserwuje czujnik deszczu i zapala diodę LED, gdy czujnik zmoknie. Tę pracę mogą wykonać dwa układy.

## complete

Twój alarm deszczowy działa. Komparator pyta tylko, które wejście jest wyższe. Gdy mokry czujnik podniesie wejście − powyżej odniesienia 4,5 V, wyjście ściąga się w dół i dioda LED świeci. Tę pracę mógłby wykonać LM393 lub LM2903.

## step:add-comparator

Odniesienie 4,5 V i czujnik deszczu są gotowe. Dodaj **podwójny komparator**. **LM393** to dobry początek. **LM2903** też się nada. Jego pin zasilania (**vcc**) idzie do czerwonego przewodu, a pin **gnd** do czarnego. Wejście + idzie przy odniesieniu. Wejście − idzie przy czujniku deszczu.

## step:add-led

Dodaj diodę **LED** od rezystora 1 kΩ do wyjścia komparatora. Jej długa nóżka jest zwrócona do rezystora. Naciśnij **Uruchom**. Jest sucho, więc dioda LED jest wyłączona. Zaznacz czujnik deszczu i przesuń **Wilgotność** w górę do 80.

## hint:needs-comparator

Przeciągnij podwójny komparator z szuflady **Części**. LM393 to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:no-power

Pin **vcc** komparatora musi dzielić kolumnę z czerwonym przewodem. Jego pin **gnd** idzie do czarnego przewodu.

## hint:minus-not-on-sensor

Wejście − komparatora musi dzielić kolumnę z dolną nóżką czujnika deszczu, gdzie idzie rezystor 10 kΩ.

## hint:reference-wrong

Wejście + powinno mieć około 4,5 V. Sprawdź, czy dzieli kolumnę z dwoma rezystorami 10 kΩ, które tworzą odniesienie.

## hint:led-not-to-output

Rezystor i dioda LED muszą tworzyć łańcuch od czerwonego przewodu do wyjścia komparatora, z krótką nóżką diody LED przy wyjściu.

## hint:led-current

Dioda LED jeszcze nie robi tego, co powinna.

## hint:still-dry

Dioda LED jest ciemna. Zmocz czujnik: zaznacz go i zwiększ **Wilgotność**, gdy Obwód działa.

## deeper:open-collector

Te komparatory mają wyjście z otwartym kolektorem. Może tylko ściągać w dół. Gdy − jest wyższe niż +, łączy wyjście z 0 V i dioda LED świeci. W przeciwnym razie puszcza, a dioda LED nie ma drogi. Na sucho czujnik ma około 40 kΩ, a − jest blisko 1,8 V. Przy wilgotności 80 % spada do około 4 kΩ, a − rośnie do około 6,4 V.
