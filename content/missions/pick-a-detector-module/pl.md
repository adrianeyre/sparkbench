## title

Wybierz moduł wykrywający

## summary

Moduł płomienia, linii, przeszkody IR albo kontaktronu ściąga swój pin OUT w dół, gdy coś wykryje. Zapal nim diodę LED.

## complete

Twój detektor działa. Moduł trzyma OUT w stanie wysokim, dopóki niczego nie wykrywa, więc dioda LED nie ma prądu. Gdy coś wykryje, ściąga OUT w dół. Wtedy prąd może płynąć z czerwonego przewodu przez rezystor i diodę LED do modułu. Moduł czujnika płomienia, czujnik linii, czujnik przeszkód IR i moduł kontaktronu działają tak samo. Moduły gazu, ciepła, wody, światła i dotyku działają odwrotnie.

## step:add-module

Dodaj **moduł wykrywający**. **Moduł czujnika płomienia** to dobry wybór. **Czujnik linii**, **czujnik przeszkód IR** albo **Moduł kontaktronu** działają tak samo. Jego VCC idzie przy czerwonym przewodzie, GND przy czarnym przewodzie, a OUT przy krótkiej nóżce diody LED. Naciśnij **Uruchom**. Nic nie wykrywa, więc dioda LED pozostaje ciemna.

## step:sense-something

Zaznacz moduł i obniż **Odległość przeszkody** do 10 cm, jakby płomień był blisko. Moduł ściąga OUT w dół i dioda LED się zapala.

## tip:sense-something

Zaznacz moduł, a potem zmień jego bodziec, gdy obwód pracuje. W czujniku płomienia przesuń **Odległość przeszkody** w dół.

## hint:needs-module

Przeciągnij **moduł wykrywający** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:vcc-not-to-plus

VCC modułu musi być w jednej kolumnie z czerwonym przewodem.

## hint:gnd-not-to-minus

GND modułu musi być w jednej kolumnie z czarnym przewodem.

## hint:out-not-to-led

OUT modułu musi być w jednej kolumnie z krótką nóżką diody LED.

## hint:led-dark

Dioda LED świeci, ale moduł niczego nie wykrywa. Sprawdź, czy krótka nóżka diody LED jest na OUT, a nie na czarnym przewodzie.

## hint:led-lit-early

Dioda LED świeci, ale moduł niczego nie wykrywa. Sprawdź, czy krótka nóżka diody LED jest na OUT, a nie na czarnym przewodzie.

## hint:led-lit

Prąd diody LED nie jest jeszcze właściwy.

## hint:senses-nothing

Dioda LED nadal jest ciemna. Zaznacz moduł i obniż **Odległość przeszkody** do 10 cm.

## deeper:open-collector-style

Każdy moduł ma mały rezystor, który trzyma OUT w stanie wysokim, i przełącznik, który łączy OUT z masą, gdy coś wykryje. Dioda LED siedzi między czerwonym przewodem a OUT, więc świeci tylko wtedy, gdy przełącznik ściąga OUT w dół. Moduły gazu, ciepła, wody, światła i dotyku robią odwrotnie. W spoczynku trzymają OUT nisko, a gdy coś wykryją, podnoszą go wysoko. Dla nich dioda LED idzie między OUT a czarny przewód.
