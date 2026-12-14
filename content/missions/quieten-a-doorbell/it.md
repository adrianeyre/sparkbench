## title

Attenuare un campanello

## summary

Metti un condensatore di sicurezza X2 ai capi del lato a 12 V di un trasformatore per campanello.

## complete

Il condensatore X2 sta ai capi del lato a 12 V del trasformatore. Fa passare solo pochi milliampere, quindi il campanello non cambia. Quelli veri assorbono il rumore elettrico. Non lavorare mai sulla vera rete elettrica: questa è una simulazione.

## step:add-the-capacitor

Aggiungi un **condensatore di sicurezza X2** sulla breadboard. Collega un piedino a S1 del trasformatore e l’altro piedino al suo S2. Imposta la sua capacità a 1 µF.

## step:run-it

Premi **Avvia**. Il campanello scatta come prima. Una piccola corrente scorre anche nel condensatore.

## tip:add-the-capacitor

Collega dal trasformatore a un foro nella stessa colonna di ogni piedino del condensatore.

## tip:run-it

Premi Avvia e lascia andare.

## hint:no-capacitor

Aggiungi un condensatore di sicurezza X2 alla breadboard e impostalo a 1 µF.

## hint:across-secondary

Collega un piedino a S1 del trasformatore e l’altro piedino al suo S2.

## hint:bell-silent

La bobina non assorbe corrente. Il circuito è in funzione?

## hint:capacitor-idle

Il condensatore non porta ancora corrente. Controlla i suoi Fili, poi avvia.

## deeper:x2-rating

I condensatori X2 sono fatti per guastarsi in sicurezza sulla rete elettrica: se uno cede, si apre invece di prendere fuoco. Sono dimensionati per 275 V AC. Qui sta a 12 V, dove un condensatore da 1 µF fa passare circa 4 mA, perché la corrente è 2π per la frequenza, per la capacità, per la tensione.
