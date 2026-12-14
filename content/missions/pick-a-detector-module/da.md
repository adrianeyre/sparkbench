## title

Vælg et detektormodul

## summary

Et flamme-, linje-, IR-forhindrings- eller reedmodul trækker sit OUT-ben lavt, når det mærker noget. Tænd en LED med det.

## complete

Din detektor virker. Modulet holder OUT højt, så længe det ikke mærker noget, så LED’en har ingen strøm. Når det mærker noget, trækker det OUT lavt. Det lader strømmen løbe fra den røde ledning gennem modstanden og LED’en ind i modulet. Et flammesensormodul, en linjefølgersensor, en IR-forhindringssensor og et reedkontaktmodul virker alle sådan. Gas-, varme-, vand-, lys- og berøringsmodulerne virker den modsatte vej.

## step:add-module

Tilføj et **detektormodul**. Et **Flammesensormodul** er et godt valg. En **Linjefølgersensor**, en **IR-forhindringssensor** eller et **Reedkontaktmodul** virker på samme måde. Dets VCC går ved den røde ledning, dets GND ved den sorte ledning og dets OUT ved LED’ens korte ben. Tryk på **Kør**. Det mærker ingenting, så LED’en forbliver mørk.

## step:sense-something

Vælg modulet og sæt **Afstand til forhindring** ned til 10 cm, som om en flamme var tæt på. Modulet trækker OUT lavt, og LED’en lyser.

## tip:sense-something

Vælg modulet, og ændr så dets stimulus, mens kredsløbet kører. For en flammesensor skal du skubbe **Afstand til forhindring** ned.

## hint:needs-module

Træk et **detektormodul** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:vcc-not-to-plus

Modulets VCC skal dele kolonne med den røde ledning.

## hint:gnd-not-to-minus

Modulets GND skal dele kolonne med den sorte ledning.

## hint:out-not-to-led

Modulets OUT skal dele kolonne med LED’ens korte ben.

## hint:led-dark

LED’en lyser, men modulet mærker ingenting. Tjek, at LED’ens korte ben sidder på OUT og ikke på den sorte ledning.

## hint:led-lit-early

LED’en lyser, men modulet mærker ingenting. Tjek, at LED’ens korte ben sidder på OUT og ikke på den sorte ledning.

## hint:led-lit

LED’ens strøm er ikke rigtig endnu.

## hint:senses-nothing

LED’en er stadig mørk. Vælg modulet og sæt **Afstand til forhindring** ned til 10 cm.

## deeper:open-collector-style

Hvert modul har en lille modstand, der holder OUT højt, og en kontakt, der forbinder OUT med stel, når det mærker noget. LED’en sidder mellem den røde ledning og OUT, så den lyser kun, når kontakten trækker OUT ned. Gas-, varme-, vand-, lys- og berøringsmodulerne gør det modsatte. De holder OUT lavt i hvile og skubber det højt, når de mærker noget. For dem sidder LED’en mellem OUT og den sorte ledning.
