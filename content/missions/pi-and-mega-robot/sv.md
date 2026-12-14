<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

En robot med Pi och Mega: hjärna och muskler

## summary

Låt en Pi-liknande dator bestämma och ett kort i Mega-stil agera: seriella kommandon från Pi:n får två motorer att snurra.

## complete

Hjärnan tänker och musklerna rör sig. Många robotar delar upp jobbet så här: en dator bestämmer, och ett mikrokontrollerkort driver motorerna.

## step:add-driver

Två kort väntar på Arbetsbänken. Den **Pi-liknande datorn** är hjärnan: dess Program i Python skickar bokstaven F (forward, framåt) och sedan S (stopp). **Kortet i Mega-stil** är musklerna: dess Program gör om varje bokstav till motorrörelser. Markera vart och ett för att läsa det.

Motorer behöver mer ström än ett stift på kortet kan ge. Lägg därför till en **motordrivare av L298N-typ** och ett **batteri** till motorerna. Koppla batteriets **+** till drivarens **12V**, dess **−** till drivarens **GND**, och koppla den **GND** till Mega-kortets **GND**.

## step:control-wires

Nu styrkablarna. Koppla Mega-kortets **D8** till drivarens **IN1**, **D9** till **IN2**, **D10** till **IN3** och **D11** till **IN4**.

## step:add-motors

Lägg till två **likströmsmotorer**, en för varje hjul. Koppla vänster motor till drivarens **OUT1** och **OUT2**, och höger motor till **OUT3** och **OUT4**.

## step:usb-link

Till sist kopplar du ihop hjärnan med musklerna. En kabel från Pi:ns **USB**-stift till Mega-kortets **USB**-stift är en USB-länk: den bär kommandona och ger också Mega-kortet ström. Här möts båda kablarna i samma kolumn på kopplingsdäcket.

## step:run-it

Tryck på **Kör**. Pi:n startar och skickar sedan F: båda motorerna snurrar. Två sekunder senare skickar den S, och de stannar. Öppna Mega-kortets **Seriemonitor** för att se varje kommando komma fram.

## tip:run-it

Tryck på **Kör**, vänta tills Pi:n har startat och titta på motorerna.

## hint:driver-not-powered

Koppla batteriets **+** till drivarens **12V**, och batteriets **−** till drivarens **GND**.

## hint:no-common-ground

Koppla drivarens **GND** till ett **GND**-stift på kortet i Mega-stil, så att båda är överens om vad 0 V är.

## hint:control-not-wired

Koppla Mega-kortets **D8**, **D9**, **D10** och **D11** till drivarens **IN1**, **IN2**, **IN3** och **IN4**, i den ordningen.

## hint:motors-not-wired

Varje motor kopplas till två utgångar: den vänstra till **OUT1** och **OUT2**, den högra till **OUT3** och **OUT4**. Motorns **+** går till den första i varje par.

## hint:boards-not-linked

Koppla ihop Pi:ns **USB**-stift och Mega-kortets **USB**-stift, genom samma kolumn på kopplingsdäcket eller med en kabel.

## hint:no-commands

Inget kommando har nått Mega-kortet än. Låt det köra: Pi:n behöver en liten stund för att starta. Kolla att USB-länken kopplar ihop de två **USB**-stiften.

## hint:motors-still

Kommandot kom fram, men motorerna snurrade inte. Kolla att batteriet når drivaren och att styrkablarna går till IN1 till IN4.

## deeper:why-two

En dator som Pi:n är bra på att bestämma: den kan köra stora Program, se med en kamera eller prata med internet. Men ibland stannar den upp en stund för att göra andra saker. Ett mikrokontrollerkort gör ett litet jobb, alltid i tid. Så Pi:n bestämmer, och Mega-kortet håller motorerna igång.

## deeper:h-bridge

Varje halva av drivaren är en H-brygga: fyra brytare runt en motor. IN1 hög och IN2 låg får motorn att snurra åt ena hållet. Byt plats på dem så snurrar den åt andra hållet. Båda låga, så stannar den.
