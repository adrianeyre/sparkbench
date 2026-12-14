## title

Een generator voor het huis

## summary

Bij een lange stroomstoring kan een generator het huis van stroom voorzien. Een omschakelaar houdt het veilig.

## overview

Een **generator** heeft een motor die een spoel in een magneet laat draaien, en maakt zo netstroom.

Je mag een generator nooit zomaar op de bedrading van het huis aansluiten. Als het net terugkwam, zouden de twee tegen elkaar vechten. Erger nog: de generator kan de netkabels in de straat onder spanning zetten, waar misschien mensen aan het werk zijn.

Daarom heeft het huis een **omschakelaar**. In de ene stand verbindt hij het huis met het net. In de andere met de generator. Met allebei kan nooit.

## components

- **Lichtnet**: uitgeschakeld. Er is een stroomstoring.
- **Generator**: draait.
- **Omschakelaar**: in de stand **Net**.
- **Lamp**: het licht in huis.

## circuit

Druk op **Start**. Het net is uit, dus het huis is donker.

Selecteer de omschakelaar en zet de **Stand** op **Generator**. De lamp brandt op de generator.

Als het net terugkomt, zet je de schakelaar weer op **Net**. De middelste stand, **Uit**, verbindt het huis met geen van beide.

## maths

De lamp gebruikt {{ lamp.wattage : W }}. Een generator moet minstens het totale vermogen leveren van alles wat tegelijk in huis draait:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Een kleine generator van 2 kW kan licht en een koelkast aan, maar geen elektrische douche.

## deeper:break-before-make

Een omschakelaar is "eerst breken, dan maken": hij opent de ene kant voordat hij de andere sluit, dus net en generator zijn nooit verbonden, zelfs niet heel even. Hij schakelt de fase en de nul. Een automatische omschakelaar doet hetzelfde vanzelf: hij start de generator als het net uitvalt en schakelt terug als het terugkomt.
