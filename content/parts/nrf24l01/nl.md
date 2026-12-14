<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **nRF24L01** is een kleine radio op 2,4 GHz. Hij verstuurt korte berichten, tot 32 bytes elk, naar andere nRF24L01-modules door een kamer heen. Een bord stelt hem in en geeft hem berichten via SPI (CE, CSN, SCK, MOSI en MISO). Zijn IRQ-pin gaat LOW als er een bericht binnenkomt of een verzending klaar is.

Twee radio's horen elkaar alleen als ze het over alles eens zijn: hetzelfde kanaal (0 tot 125), dezelfde datasnelheid (250 kbps, 1 Mbps of 2 Mbps), dezelfde payloadgrootte, en een adres van vijf bytes waarnaar de zender schrijft en waarop de ontvanger een leespijp open heeft. De ontvanger moet luisteren. Als een bericht doorkomt, stuurt de ontvanger een bevestiging terug, zodat de zender weet dat het aankwam.

Hij werkt alleen op 3,3 V: 5 V beschadigt hem, al accepteren zijn signaalpinnen de niveaus van een bord van 5 V. Zenden vraagt korte stroomstoten, dus zet een condensator van 10 µF over VCC en GND vlak bij de module. Zonder condensator reset de radio of verliest hij berichten. Zijn header van 2×4 past niet op een breadboard, dus hij ligt op de Werkbank en je verbindt draden met zijn pinnen.
