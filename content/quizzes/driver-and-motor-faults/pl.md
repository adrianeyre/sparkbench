## title

Sterowniki i silniki z usterką

## summary

Każdy obwód powinien działać, ale jedna rzecz jest nie tak. Znajdź ją.

## question:kicker-flyback

Tranzystor powinien uruchomić ten elektromagnes 5 V, gdy się włącza, ale obwód zwiera. Co jest nie tak?

## hint:kicker-flyback

Spójrz na diodę na elektromagnesie. W którą stronę powinien być skierowany jej pasek?

## explain:kicker-flyback

Dioda jest włożona odwrotnie. Jej pasek musi być skierowany do +, żeby przewodziła tylko wtedy, gdy cewka się odbije. Odwrócona łączy + z tranzystorem i zwiera zasilanie.

## question:sn754410-enable

Ten SN754410 powinien obracać silnik, ale silnik stoi. Przełącznik jest włączony. Co jest nie tak?

## hint:sn754410-enable

Mostek potrzebuje, żeby jego pin enable był w stanie wysokim, zanim wysteruje silnik.

## explain:sn754410-enable

Pin 1, czyli enable, nie jest połączony z +. Gdy enable jest niski, wyjścia układu pozostają wyłączone, cokolwiek mówią wejścia.

## question:tb6612-standby

Ten TB6612FNG powinien obracać silnik, ale silnik stoi. Co jest nie tak?

## hint:tb6612-standby

TB6612FNG ma pin, który włącza lub wyłącza cały układ.

## explain:tb6612-standby

STBY, czyli pin czuwania, nie jest połączony z +. Układ śpi, dopóki STBY nie przejdzie w stan wysoki, więc silnik nic nie dostaje.

## question:l298n-ground

Ten moduł L298N powinien obracać silnik, ale nic się nie dzieje. Co jest nie tak?

## hint:l298n-ground

Moduł sterownika potrzebuje drogi powrotnej do strony − zasilania.

## explain:l298n-ground

Pin GND modułu nie jest połączony z szyną −. Bez masy żaden prąd nie może przepłynąć przez moduł, więc silnik się nie kręci.

## question:uln2803-ground

ULN2803 powinien zapalić diodę LED i przyciągnąć elektromagnes, ale oba pozostają wyłączone. Co jest nie tak?

## hint:uln2803-ground

Układ ściąga swoje wyjścia w dół. Dokąd idzie ten prąd?

## explain:uln2803-ground

Pin 9, czyli masa układu, nie jest połączony z −. Każdy przełącznik wyjściowy kończy się na tym pinie, więc nic nie może przyjąć prądu.

## question:uln2003-led-backwards

Matryca ULN2003 powinna zapalić tę czerwoną diodę LED, ale dioda LED pozostaje ciemna. Co jest nie tak?

## hint:uln2003-led-backwards

Spójrz na nóżki diody LED. W którą stronę płynie przez nią prąd?

## explain:uln2003-led-backwards

Dioda LED jest włożona odwrotnie. Jej długa nóżka (anoda) musi być skierowana do strony +, a krótka do wyjścia układu.
