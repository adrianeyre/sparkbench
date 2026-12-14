<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **koppanemometer** måler vindhastighet. Tre kopper på en aksel snurrer i vinden, og en magnet på akselen lukker en reed-bryter én gang per runde. Bryteren lukkes én gang i sekundet for hver 2,4 km/t vind.

Den har to ledninger, A og B: de to endene av bryteren. Koble den ene til en pinne på kortet satt som INPUT_PULLUP og den andre til GND; pinnen leser LOW mens bryteren er lukket (her i halvparten av hver runde). Tell de fallende flankene, helst med et avbrudd, over noen sekunder: km/t = lukkinger per sekund × 2,4.

Still inn **Vindhastighet** under en kjøring. Den står sammen med vindfløyen og regnmåleren i en værstasjon.
