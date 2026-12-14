<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **MAX30102** manda luce rossa e infrarossa nella punta di un dito e misura quanta ne torna indietro. Ogni battito del cuore spinge un po' più di sangue nel dito, che assorbe un po' più luce, quindi la lettura cala a tempo con il tuo polso.

Parla con una scheda via I2C all'indirizzo 0x57 e tiene le sue letture in una coda di 32 campioni. Un programma trova il battito nelle letture a infrarossi e confronta il rosso con l'infrarosso per stimare la SpO₂, cioè quanto ossigeno porta il sangue.

Si usa nei pulsossimetri, nei cardiofrequenzimetri e negli apparecchi per il fitness. Un dito simulato non sostituisce mai un vero dispositivo medico.
