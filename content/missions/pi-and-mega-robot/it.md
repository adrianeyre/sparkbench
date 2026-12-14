<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Un robot Pi e Mega: cervello e muscoli

## summary

Lascia decidere un computer tipo Pi e fai agire una scheda stile Mega: i comandi seriali del Pi fanno girare due motori.

## complete

Il cervello pensa e i muscoli si muovono. Tanti robot si dividono il lavoro così: un computer decide e una scheda a microcontrollore muove i motori.

## step:add-driver

Sul Banco aspettano due schede. Il **computer tipo Pi** è il cervello: il suo programma Python manda la lettera F (avanti), poi S (stop). La **scheda stile Mega** è il muscolo: il suo programma trasforma ogni lettera in movimenti dei motori. Seleziona ognuno dei due per leggerlo.

I motori hanno bisogno di più corrente di quella che può dare un pin della scheda, quindi aggiungi un **modulo driver per motori L298N** e una **batteria** per i motori. Collega il **+** della batteria al **12V** del driver, il suo **−** al **GND** del driver, e collega quel **GND** al **GND** del Mega.

## step:control-wires

Ora i fili di controllo. Collega **D8** del Mega a **IN1** del driver, **D9** a **IN2**, **D10** a **IN3** e **D11** a **IN4**.

## step:add-motors

Aggiungi due **motori DC**, uno per ogni ruota. Collega il motore sinistro a **OUT1** e **OUT2** del driver, e il motore destro a **OUT3** e **OUT4**.

## step:usb-link

Per ultimo, collega il cervello al muscolo. Un filo dal pin **USB** del Pi al pin **USB** del Mega è un collegamento USB: porta i comandi e dà anche corrente al Mega. Qui i due fili si incontrano in una colonna della breadboard.

## step:run-it

Premi **Avvia**. Il Pi si accende, poi manda F: tutti e due i motori girano. Due secondi dopo manda S, e si fermano. Apri il **Monitor seriale** del Mega per vedere arrivare ogni comando.

## tip:run-it

Premi **Avvia**, aspetta che il Pi si accenda e guarda i motori.

## hint:driver-not-powered

Collega il **+** della batteria al **12V** del driver, e il **−** della batteria al **GND** del driver.

## hint:no-common-ground

Collega il **GND** del driver a un pin **GND** della scheda stile Mega, così tutti e due sono d’accordo su cosa sono 0 V.

## hint:control-not-wired

Collega **D8**, **D9**, **D10** e **D11** del Mega a **IN1**, **IN2**, **IN3** e **IN4** del driver, in quest’ordine.

## hint:motors-not-wired

Ogni motore si collega a due uscite: quello sinistro a **OUT1** e **OUT2**, quello destro a **OUT3** e **OUT4**. Il **+** del motore va alla prima uscita di ogni coppia.

## hint:boards-not-linked

Collega il pin **USB** del Pi e il pin **USB** del Mega, nella stessa colonna della breadboard o con un solo filo.

## hint:no-commands

Al Mega non è ancora arrivato nessun comando. Lascialo andare: il Pi ci mette un momento ad accendersi. Controlla che il collegamento USB unisca i due pin **USB**.

## hint:motors-still

Il comando è arrivato, ma i motori non hanno girato. Controlla che la batteria arrivi al driver e che i fili di controllo vadano da IN1 a IN4.

## deeper:why-two

Un computer come il Pi è bravo a decidere: può far girare programmi grandi, vedere con una telecamera o parlare con internet. Però a volte si ferma un momento per fare altri lavori. Una scheda a microcontrollore fa un solo piccolo lavoro, sempre in tempo. Così il Pi decide e il Mega tiene in moto i motori.

## deeper:h-bridge

Ogni metà del driver è un ponte H: quattro interruttori intorno a un motore. IN1 alto e IN2 basso lo fanno girare in un verso. Scambiali e gira nell’altro verso. Tutti e due bassi, e si ferma.
