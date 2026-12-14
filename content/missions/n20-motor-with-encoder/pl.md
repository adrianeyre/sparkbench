## title

Liczenie obrotów silnika

## summary

TB6612FNG napędza mały motoreduktor N20. Jego enkoder wysyła impulsy, więc płytka może liczyć obroty i podawać prędkość.

## complete

N20 się kręci, a płytka liczy impulsy jego enkodera. Trzy impulsy to jeden obrót silnika, a 300 to jeden obrót wału, bo przekładnia ma 100 do 1. Płytka zamienia liczbę na obr./min. Liczenie obrotów to sposób, w jaki robot wie, jak daleko dojechał.

## step:add-driver

Dodaj **sterownik TB6612FNG**. Jego piny AIN1, AIN2, PWMA i STBY idą do pinów 7, 8, 5 i 9 płytki. Jego pin VM idzie obok czerwonego przewodu, VCC do 5V płytki, a piny GND obok czarnego przewodu.

## step:add-motor

Dodaj **motoreduktor N20 z enkoderem**. Jego dwa piny silnika idą do AO1 i AO2 sterownika. Pin enkodera C1 idzie do pinu 2 płytki. Jego GND idzie obok czarnego przewodu, a zasilanie enkodera do 5V płytki. Naciśnij **Uruchom**: silnik się kręci, a Monitor szeregowy pokazuje obr./min.

## hint:needs-driver

Przeciągnij **sterownik TB6612FNG** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:ain1-not-on-pin

AIN1 sterownika musi dzielić kolumnę z pinem 7 płytki.

## hint:pwma-not-on-pin

PWMA sterownika musi dzielić kolumnę z pinem 5 płytki.

## hint:stby-not-on-pin

STBY sterownika musi dzielić kolumnę z pinem 9 płytki.

## hint:vm-not-to-plus

VM sterownika musi dzielić kolumnę z czerwonym przewodem.

## hint:gnd-not-to-minus

GND sterownika musi dzielić kolumnę z czarnym przewodem.

## hint:needs-motor

Przeciągnij **motoreduktor N20 z enkoderem** z szuflady **Części**.

## hint:motor-not-on-ao1

M1 silnika musi dzielić kolumnę z AO1 sterownika.

## hint:encoder-not-on-pin

C1 enkodera musi dzielić kolumnę z pinem 2 płytki.

## hint:motor-current

Silnik nie dostaje jeszcze właściwego prądu.

## hint:motor-still

Silnik się nie kręci. Sprawdź, czy STBY jest podłączony: sterownik śpi, dopóki STBY nie przejdzie w stan wysoki.

## deeper:standby-pin

TB6612FNG ma pin czuwania. Utrzymywany w stanie niskim wyłącza oba silniki, żeby oszczędzać energię. Program podnosi STBY, żeby obudzić sterownik, więc brakujący przewód STBY zatrzymuje silnik.

## deeper:why-an-encoder

Silnik bez enkodera działa, ale nikt nie wie, jak daleko się obrócił. Enkoder daje impuls na każdą część obrotu. Policz impulsy i znasz obroty. Dwa kanały enkodera mówią też, w którą stronę się obracał.
