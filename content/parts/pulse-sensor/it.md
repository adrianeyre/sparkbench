<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **sensore di battito** è un piccolo disco rotondo con un LED verde e un sensore di luce uno accanto all'altro. Premi la punta di un dito sopra e la luce verde entra nella pelle; a ogni battito del cuore il sangue nel dito si gonfia un po' e assorbe più luce, quindi ne torna meno al sensore.

Il suo filo di segnale (S) dà una tensione analogica che sta a metà dell'alimentazione quando non c'è niente sopra, e sale e scende di circa un terzo dell'alimentazione quando c'è un dito: una salita rapida a ogni battito, una discesa più lenta e una piccola gobba (l'incisura dicrota) quando la valvola del cuore si chiude. Si collega con tre fili: S, + (da 3 a 5 V) e −. Leggi S con analogRead circa 50 volte al secondo e conta i picchi per calcolare i battiti al minuto.

Va bene per misuratori di battito e progetti di fitness. Serve solo per imparare, non per uso medico.
