## title

Geregelde stroom

## summary

Een 7805-regelaar maakt van een ruwe voeding een stabiele 5 V.

## overview

Een batterij geeft geen stabiele spanning. Hij zakt langzaam weg terwijl hij leegloopt. Ook een stekkervoeding kan schommelen. Veel schakelingen hebben de hele tijd dezelfde spanning nodig.

Een **spanningsregelaar** lost dit op. De 7805 neemt een hogere spanning op en geeft een stabiele 5 V af, zolang de ingang een beetje boven 5 V blijft.

Er is een prijs. De regelaar houdt de extra spanning alleen maar tegen. Hij verandert dat extra in warmte. Dit heet **verspild vermogen**. Hoe groter het verschil tussen ingang en uitgang, hoe meer warmte.

De regelaar heeft ook een **dropout** nodig. De ingang moet iets hoger zijn dan de uitgang, anders zakt de uitgang ook weg.

## components

- **DC-voeding**: eerst 9 V. Je kunt hem veranderen.
- **Condensator**: 100 µF op de ingang. Hij egaliseert plotselinge veranderingen.
- **7805-regelaar**: drie pinnen. De ingang, de massa en een stabiele 5 V-uitgang.
- **Kleine condensator**: 100 nF op de uitgang. Hij houdt de uitgang rustig.
- **Weerstand**: 330 Ω, om de led veilig te houden.
- **Led**: groen. Dit is de belasting.

## circuit

Druk op **Start**. De groene led gaat branden op een stabiele 5 V.

Selecteer de voeding en verander de **Spanning**. Bij 12 V ziet de led er precies hetzelfde uit. De regelaar redt het.

Zet hem nu terug naar 5 V. De led wordt zwakker. De ingang is te laag om 5 V vast te houden. Dat is de dropout.

## maths

Over de led staat ongeveer 2 V. De rest staat over de weerstand:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Nu loopt er {{ I(led-resistor) }}. De regelaar laat de extra spanning wegvallen. Hij verspilt:

$$ P = (Vin − 5) × I $$

Met {{ supply.voltage }} op de ingang is dat ongeveer {{ (supply.voltage - 5) * I(led-resistor) : W }}. Slechts {{ 5 * I(led-resistor) : W }} bereikt de belasting.

## deeper:dropout

Een 7805 heeft op zijn ingang ongeveer 2 V meer nodig dan hij afgeeft. Een 7805 heeft dus minstens 7 V nodig. Een **low-dropout**-regelaar heeft maar een paar tiende volt extra nodig. Daarom gebruikt men ze met batterijen: ze blijven werken terwijl de batterij leegloopt en verspillen minder.
