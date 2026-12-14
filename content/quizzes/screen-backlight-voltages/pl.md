## title

Podświetlenia i ich rezystory

## summary

Pin podświetlenia ekranu to obciążenie z własnym rezystorem w środku. Dodaj rezystor przed nim i oblicz napięcie na pinie.

## question:nokia-backlight-pin

Nokia 5110 działa na 3,3 V. Rezystor 100 Ω biegnie od 3,3 V do jej pinu podświetlenia. Podświetlenie ma w środku 330 Ω. Jakie napięcie jest na pinie podświetlenia?

## explain:nokia-backlight-pin

Oba rezystory tworzą dzielnik: 100 Ω nad 330 Ω. Pin dostaje 330 ÷ 430 z 3,3 V, czyli około 2,5 V.

## question:st7735-backlight-pin

Wyświetlacz TFT 1,8" jest zasilany napięciem 5 V. Rezystor 300 Ω biegnie od 5 V do jego pinu LED. Podświetlenie pobiera prąd jak 150 Ω. Jakie napięcie jest na pinie LED?

## explain:st7735-backlight-pin

To dzielnik: 300 Ω nad 150 Ω. Pin dostaje 150 ÷ 450 z 5 V, czyli około 1,7 V. Podświetlenie świeciłoby słabo.

## question:ili9341-backlight-pin

Wyświetlacz TFT 2,4" jest zasilany napięciem 5 V. Rezystor 100 Ω biegnie od 5 V do jego pinu LED. Duże podświetlenie pobiera prąd jak 68 Ω. Jakie napięcie jest na pinie LED?

## explain:ili9341-backlight-pin

To dzielnik: 100 Ω nad 68 Ω. Pin dostaje 68 ÷ 168 z 5 V, czyli około 2,0 V. Duży ekran bierze więcej prądu niż mały, więc ten sam rezystor traci więcej napięcia.

## question:lcd1602-backlight-current

Podświetlenie wyświetlacza LCD 16×2 ma w środku rezystor 100 Ω, a potem białą diodę LED, na której spada około 3 V. Rezystor 220 Ω biegnie od 5 V do jego pinu A, a K idzie do 0 V. Jaki mniej więcej prąd płynie?

## explain:lcd1602-backlight-current

Rezystory sumują się do 320 Ω. Dioda LED zabiera około 3 V, więc na rezystorach zostają 2 V. 2 ÷ 320 to około 6 mA. Prawdziwa odpowiedź jest trochę inna, bo spadek napięcia na diodzie LED zmienia się z prądem.

## question:lcd2004-supply-current

Wyświetlacz LCD 20×4 z modułem I2C pobiera prąd jak rezystor 200 Ω. Rezystor 100 Ω jest między 5 V a jego VCC. Jaki prąd płynie?

## explain:lcd2004-supply-current

Oba rezystory są połączone szeregowo: razem 300 Ω. 5 V ÷ 300 Ω to około 17 mA. Podświetlenie to największa część tego prądu.
