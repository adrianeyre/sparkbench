## title

Välj en detektormodul

## summary

En flamm-, linje-, IR-hinder- eller reedmodul drar sitt OUT-stift lågt när den känner av något. Tänd en lysdiod med den.

## complete

Din detektor fungerar. Modulen håller OUT högt så länge den inte känner av något, så lysdioden har ingen ström. När den känner av något drar den OUT lågt. Då kan strömmen gå från den röda kabeln genom motståndet och lysdioden in i modulen. En flammsensormodul, en linjeföljarsensor, en IR-hindersensor och en reedkontaktmodul fungerar alla så. Gas-, värme-, vatten-, ljus- och beröringsmodulerna fungerar tvärtom.

## step:add-module

Lägg till en **detektormodul**. En **Flamsensormodul** är ett bra val. En **Linjeföljarsensor**, en **IR-hindersensor** eller en **Reedkontaktmodul** fungerar likadant. Dess VCC går vid den röda kabeln, dess GND vid den svarta kabeln och dess OUT vid lysdiodens korta ben. Tryck på **Kör**. Den känner inte av något, så lysdioden förblir mörk.

## step:sense-something

Välj modulen och sänk **Avstånd till hinder** till 10 cm, som om en låga var nära. Modulen drar OUT lågt och lysdioden tänds.

## tip:sense-something

Välj modulen och ändra sedan dess stimulus medan kretsen körs. För en flammsensor skjuter du **Avstånd till hinder** nedåt.

## hint:needs-module

Dra en **detektormodul** från lådan **Delar**.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:vcc-not-to-plus

Modulens VCC måste dela kolumn med den röda kabeln.

## hint:gnd-not-to-minus

Modulens GND måste dela kolumn med den svarta kabeln.

## hint:out-not-to-led

Modulens OUT måste dela kolumn med lysdiodens korta ben.

## hint:led-dark

Lysdioden lyser, men modulen känner inte av något. Kontrollera att lysdiodens korta ben sitter på OUT, inte på den svarta kabeln.

## hint:led-lit-early

Lysdioden lyser, men modulen känner inte av något. Kontrollera att lysdiodens korta ben sitter på OUT, inte på den svarta kabeln.

## hint:led-lit

Lysdiodens ström är inte rätt än.

## hint:senses-nothing

Lysdioden är fortfarande mörk. Välj modulen och sänk **Avstånd till hinder** till 10 cm.

## deeper:open-collector-style

Varje modul har ett litet motstånd som håller OUT högt, och en brytare som kopplar OUT till jord när den känner av något. Lysdioden sitter mellan den röda kabeln och OUT, så den lyser bara när brytaren drar OUT nedåt. Gas-, värme-, vatten-, ljus- och beröringsmodulerna gör tvärtom. De håller OUT lågt i vila och trycker det högt när de känner av något. För dem sitter lysdioden mellan OUT och den svarta kabeln.
