## title

Serwa na płytce sterownika

## summary

PCA9685 tworzy impulsy dla maksymalnie 16 serw z tylko dwóch przewodów I2C. Dodaj jeden, a potem serwo o ciągłym obrocie.

## complete

Płytka rozmawia z PCA9685 tylko dwoma przewodami. PCA9685 sam tworzy potem impulsy dla serw. Zwykłe serwo jedzie na kąt, który mówi jego impuls. Serwo o ciągłym obrocie używa tego samego impulsu jako prędkości: 1,5 ms zatrzymuje je, dłuższy obraca w jedną stronę, krótszy w drugą.

## step:add-driver

Dodaj **sterownik PCA9685**. Jego piny SDA i SCL idą do pinów A4 i A5 płytki. Jego VCC idzie do 5V płytki, a GND przy czarnym przewodzie. Jego pin V+ idzie przy czerwonym przewodzie: serwa biorą zasilanie z V+. Jego pin PWM0 idzie do nóżki sygnałowej serwa.

## step:add-wheel

Dodaj **serwo o ciągłym obrocie**. Jego nóżka sygnałowa idzie do pinu **PWM1** sterownika. Jego czerwona nóżka idzie przy czerwonym przewodzie, a ciemna nóżka przy czarnym przewodzie. Naciśnij **Uruchom**: serwo się wychyla, a koło się kręci, potem zatrzymuje.

## hint:needs-driver

Przeciągnij **sterownik PCA9685** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:sda-not-on-pin

SDA sterownika musi być w jednej kolumnie z pinem A4 płytki.

## hint:scl-not-on-pin

SCL sterownika musi być w jednej kolumnie z pinem A5 płytki.

## hint:vplus-not-to-plus

V+ sterownika musi być w jednej kolumnie z czerwonym przewodem.

## hint:pwm0-not-on-servo

PWM0 sterownika musi być w jednej kolumnie z nóżką sygnałową serwa.

## hint:needs-wheel

Przeciągnij **serwo o ciągłym obrocie** z szuflady **Części**.

## hint:signal-not-on-pwm1

Nóżka sygnałowa koła musi być w jednej kolumnie z PWM1 sterownika.

## hint:wheel-not-to-plus

Nóżka zasilania koła musi być w jednej kolumnie z czerwonym przewodem.

## hint:wheel-current

Serwo o ciągłym obrocie nie pobiera jeszcze właściwego prądu.

## hint:wheel-still

Koło się nie kręci. Sprawdź jego trzy nóżki: sygnał do PWM1, zasilanie do czerwonego, masa do czarnego.

## deeper:two-wires

I2C to sposób, w jaki układy rozmawiają dwoma przewodami, SDA dla danych i SCL dla zegara. PCA9685 nasłuchuje pod adresem, tutaj 0x40. Płytka mówi mu, jaką szerokość impulsu ma tworzyć na każdym z jego 16 kanałów. To uwalnia własne piny płytki.

## deeper:continuous-servo

Wewnątrz serwa o ciągłym obrocie sprzężenie zwrotne do jego położenia jest odcięte. Nie potrafi znaleźć kąta. Więc impuls ustala prędkość: 1,5 ms to stop, 2 ms to pełna prędkość w jedną stronę, a 1 ms to pełna prędkość w drugą.
