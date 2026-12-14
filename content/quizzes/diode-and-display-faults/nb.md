## title

Dioder og displayer med feil

## summary

Hver krets skulle fungere, men én ting er feil. Finn den.

## question:guard-1n4007

En 1N4007-diode beskytter denne LED-en, men LED-en forblir mørk. Hva er galt?

## hint:guard-1n4007

Se på stripen på dioden. Hvilken vei skal den vende?

## explain:guard-1n4007

1N4007 sitter feil vei, så den blokkerer strømmen. Stripen (katoden) må vende mot LED-en, bort fra batteriet.

## question:guard-bat85

En BAT85 Schottky-diode mater denne LED-en, men LED-en forblir mørk. Hva er galt?

## hint:guard-bat85

En Schottky-diode er fortsatt en diode. Hvilken vei vender stripen?

## explain:guard-bat85

BAT85 er snudd, så den blokkerer strømmen. Snu den tilbake, så lyser LED-en.

## question:zener-backwards

En 5,1 V Zener-diode skal holde 5,1 V til LED-en, men LED-en forblir mørk. Hva er galt?

## hint:zener-backwards

En Zener holder spenningen sin bare når den er snudd: stripe mot +.

## explain:zener-backwards

Zeneren sitter feil vei. Vendt forover virker den som en vanlig diode og holder bare 0,7 V, som er for lite til LED-en. Snudd holder den 5,1 V.

## question:anode-common-to-minus

Segment a på et display med felles anode og en LED står i serie, og begge skulle lyse, men de forblir mørke. Hva er galt?

## hint:anode-common-to-minus

Hvor skal det felles benet på et display med felles anode gå?

## explain:anode-common-to-minus

Det felles benet er på −, men et display med felles anode trenger det på +. Da lyser hvert segment når det trekkes ned til − gjennom motstanden sin.

## question:rgb-common-to-minus

Det røde benet på en RGB-LED med felles anode og en LED står i serie, og begge skulle lyse, men de forblir mørke. Hva er galt?

## hint:rgb-common-to-minus

Hvor skal det felles benet på en RGB-LED med felles anode gå?

## explain:rgb-common-to-minus

Det felles benet er på −, men en LED med felles anode trenger det på +. Med begge endene på − kan det ikke gå strøm.

## question:bar-loose

Et segment i en stolpegraf og en LED står i serie, og begge skulle lyse, men de forblir mørke. Hva er galt?

## hint:bar-loose

Sjekk at hvert ben på det tente segmentet deler kolonne med en ledning.

## explain:bar-loose

Katodebenet på segmentet står i en kolonne for seg selv. Ingenting kobler det til LED-en, så det kan ikke gå strøm gjennom segmentet.

## question:bridge-ac-open

En brolikeretter skulle tent LED-en, men LED-en forblir mørk. Hva er galt?

## hint:bridge-ac-open

Se på de to ~-bena på broen.

## explain:bridge-ac-open

Ett ~-ben på broen er ikke koblet til forsyningen. Broen trenger begge ~-bena tilkoblet, ellers kan det ikke gå strøm gjennom den.
