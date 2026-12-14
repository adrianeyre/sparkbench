## title

Dioder og displays, der er gået galt

## summary

Hvert kredsløb skulle virke, men én ting er galt. Find den.

## question:guard-1n4007

En 1N4007-diode beskytter denne LED, men LED'en forbliver mørk. Hvad er der galt?

## hint:guard-1n4007

Se på stregen på dioden. Hvilken vej skal den vende?

## explain:guard-1n4007

1N4007 vender forkert, så den blokerer strømmen. Stregen (katoden) skal vende mod LED'en, væk fra batteriet.

## question:guard-bat85

En BAT85 Schottky-diode forsyner denne LED, men LED'en forbliver mørk. Hvad er der galt?

## hint:guard-bat85

En Schottky-diode er stadig en diode. Hvilken vej vender dens streg?

## explain:guard-bat85

BAT85 er vendt om, så den blokerer strømmen. Vend den tilbage, så lyser LED'en.

## question:zener-backwards

En 5,1 V Zener-diode skal holde 5,1 V til LED'en, men LED'en forbliver mørk. Hvad er der galt?

## hint:zener-backwards

En Zener holder kun sin spænding, når den vender omvendt: streg mod +.

## explain:zener-backwards

Zeneren vender forkert. Vendt fremad virker den som en almindelig diode og holder kun 0,7 V, hvilket er for lidt til LED'en. Vendt omvendt holder den 5,1 V.

## question:anode-common-to-minus

Segment a på et display med fælles anode og en LED sidder i serie, og begge skulle lyse, men de forbliver mørke. Hvad er der galt?

## hint:anode-common-to-minus

Hvor skal det fælles ben på et display med fælles anode hen?

## explain:anode-common-to-minus

Det fælles ben sidder på −, men et display med fælles anode skal have det på +. Så lyser hvert segment, når det trækkes ned til − gennem sin modstand.

## question:rgb-common-to-minus

Det røde ben på en RGB-LED med fælles anode og en LED sidder i serie, og begge skulle lyse, men de forbliver mørke. Hvad er der galt?

## hint:rgb-common-to-minus

Hvor skal det fælles ben på en RGB-LED med fælles anode hen?

## explain:rgb-common-to-minus

Det fælles ben sidder på −, men en LED med fælles anode skal have det på +. Når begge ender sidder på −, kan der ikke løbe strøm.

## question:bar-loose

Et segment i en bargraf og en LED sidder i serie, og begge skulle lyse, men de forbliver mørke. Hvad er der galt?

## hint:bar-loose

Tjek, at hvert ben på det tændte segment deler kolonne med en ledning.

## explain:bar-loose

Segmentets katodeben sidder i en kolonne for sig selv. Intet forbinder det med LED'en, så der kan ikke løbe strøm gennem segmentet.

## question:bridge-ac-open

En brolikeretter skulle få LED'en til at lyse, men LED'en forbliver mørk. Hvad er der galt?

## hint:bridge-ac-open

Se på brolikeretterens to ~-ben.

## explain:bridge-ac-open

Det ene ~-ben på broen er ikke forbundet til forsyningen. Broen skal have begge ~-ben tilsluttet, ellers kan der ikke løbe strøm igennem den.
