## title

Krokuj silnik krokowy z przekładnią

## summary

Mały silnik krokowy 28BYJ-48 potrzebuje więcej prądu, niż daje pin płytki. Płytka sterownika ULN2003 krokuje go za ciebie.

## complete

Twój silnik krokowy robi jeden pełny obrót, a potem pół obrotu z powrotem. Płytka wysyła cztery piny według wzoru. Sterownik ULN2003 wzmacnia każdy z nich, żeby cewki silnika dostawały dość prądu. Cztery diody LED na sterowniku zapalają się po kolei, gdy silnik robi kroki. Przekładnia w silniku zamienia 2048 kroków na jeden obrót wału.

## step:add-driver

Dodaj **płytkę sterownika ULN2003**. Jej piny IN1 do IN4 idą do pinów 8, 9, 10 i 11 płytki. Jej pin VCC idzie przy czerwonym przewodzie, a pin GND przy czarnym.

## step:add-motor

Dodaj **silnik krokowy 28BYJ-48**. Jego cztery przewody cewek idą do czterech pinów wyjściowych sterownika: niebieski, różowy, żółty i pomarańczowy. Jego czerwony przewód idzie do szyny +. Naciśnij **Uruchom**: silnik robi jeden obrót, potem pół obrotu z powrotem.

## hint:needs-driver

Przeciągnij **płytkę sterownika ULN2003** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:in1-not-on-pin

IN1 sterownika musi być w tej samej kolumnie co pin 8 płytki.

## hint:in4-not-on-pin

IN4 sterownika musi być w tej samej kolumnie co pin 11 płytki.

## hint:vcc-not-to-plus

VCC sterownika musi być w tej samej kolumnie co czerwony przewód.

## hint:gnd-not-to-minus

GND sterownika musi być w tej samej kolumnie co czarny przewód.

## hint:needs-motor

Przeciągnij **silnik krokowy 28BYJ-48** z szuflady **Części**.

## hint:red-not-to-plus

Czerwony przewód silnika musi łączyć się z szyną +.

## hint:blue-not-on-driver

Niebieski przewód silnika musi być w tej samej kolumnie co OUT4 sterownika.

## hint:orange-not-on-driver

Pomarańczowy przewód silnika musi być w tej samej kolumnie co OUT1 sterownika.

## hint:program-silent

Naciśnij **Uruchom** i poczekaj chwilę, aż płytka uruchomi swój Program.

## deeper:why-a-driver

Każda cewka tego silnika pobiera około 100 mA. Pin płytki daje około 20 mA, więc sam sobie z tym nie poradzi. ULN2003 zawiera siedem kluczy z tranzystorami Darlingtona. Każdy z nich pozwala małemu prądowi pinu włączyć duży prąd cewki. Małe diody LED na płytce pokazują, które cewki są włączone.

## deeper:gearing

Silnik krokowy potrzebuje 32 kroków na jeden obrót. Przekładnia w środku spowalnia to 64 razy. Wał potrzebuje więc 2048 kroków na jeden obrót. Obraca się wolno, ale z dużą siłą.
