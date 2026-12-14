<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł LoRa** to radio dalekiego zasięgu. Używa układu takiego jak SX1278 albo RFM95 i rozkłada każdy pakiet na szerokie pasmo w rosnących „ćwierknięciach” (chirpach), więc nawet maleńki sygnał da się usłyszeć: kilka kilometrów w otwartym terenie, z baterii, która wystarcza na miesiące. W zamian jest wolny i wysyła tylko kilkaset bajtów na sekundę.

Moduł ma osiem pinów: GND, 3.3V, MISO, MOSI, SCK i NSS do SPI, RST do resetu oraz DIO0, który przechodzi w stan HIGH, gdy pakiet został wysłany albo dotarł. Pracuje tylko na 3,3 V. Radio siedzi pod metalową osłoną, a zwinięta sprężynka to jego antena.

Dwa moduły LoRa słyszą się tylko wtedy, gdy mają wspólne cztery rzeczy: częstotliwość (na przykład 433 MHz), współczynnik rozpraszania (od 7 do 12: wyższy jest wolniejszy, ale sięga dalej), szerokość pasma (na przykład 125 kHz) i słowo synchronizacji (0x12, chyba że oba Programy je zmienią). Ustawia je biblioteka `LoRa` w C i moduł `lora` w Pythonie. Nadaje się do stacji pogodowych, czujników w terenie i nadajników sygnałowych.
