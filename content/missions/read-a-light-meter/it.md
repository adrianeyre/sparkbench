## title

Leggi un luxmetro

## summary

Un luxmetro BH1750 dice a una scheda quanto è forte la luce, in lux, con due fili. Costruisci una luce notturna.

## complete

Il tuo luxmetro funziona. Il BH1750 misura la luce e manda un numero alla scheda via I2C, con i piedini SDA e SCL. La scheda stampa i lux. Quando la luce scende sotto 50 lx, il Programma della scheda accende il LED, come una luce notturna.

## step:add-meter

Aggiungi un luxmetro **BH1750**. Il suo piedino VCC va al piedino **5V** della scheda e il suo piedino GND vicino al filo nero. Il suo SDA va ad **A4** della scheda e il suo SCL ad **A5**. La scheda sta già eseguendo il suo Programma.

## step:read-light

Premi **Avvia**. La scheda stampa il livello di luce. Poi seleziona il luxmetro e abbassa il **Livello di luce** a 20 lx. Il LED si accende.

## tip:read-light

Premi **Avvia**, poi seleziona il luxmetro e fai scorrere il **Livello di luce** verso il basso.

## hint:needs-meter

Trascina un **BH1750** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vcc-not-to-5v

Il VCC del luxmetro deve stare nella stessa colonna del piedino **5V** della scheda.

## hint:gnd-not-to-minus

Il GND del luxmetro deve stare nella stessa colonna del filo nero.

## hint:sda-not-on-a4

L’SDA del luxmetro deve stare nella stessa colonna del piedino **A4** della scheda.

## hint:scl-not-on-a5

L’SCL del luxmetro deve stare nella stessa colonna del piedino **A5** della scheda.

## hint:no-reading

La scheda non ha stampato nessuna lettura di luce. Premi **Avvia** e controlla i quattro fili del luxmetro.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:light-still-bright

Il LED è spento. Seleziona il luxmetro e abbassa il **Livello di luce** sotto 50 lx mentre il Circuito è in funzione.

## deeper:lux-scale

Il lux misura quanta luce cade su una superficie. Una stanza buia ha circa 1 lx, un soggiorno circa 100 lx, un ufficio circa 500 lx e il sole forte oltre 50 000 lx. Una LDR dà solo una resistenza che cambia, ma il BH1750 dà un numero in unità reali, calcolato dentro il chip.
